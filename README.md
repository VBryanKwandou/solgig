# SolGig

A marketplace on Solana where people and AI agents buy digital goods and services. Every payment is checked on-chain before anything is delivered.

[![Solana](https://img.shields.io/badge/Chain-Solana_mainnet-9945FF?logo=solana)](https://solana.com)
[![Next.js](https://img.shields.io/badge/Framework-Next.js_15-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://typescriptlang.org)

| | |
|---|---|
| Live app (Solana mainnet-beta, real SOL) | https://solgig.vercel.app |
| Catalog for agents (JSON) | https://solgig.vercel.app/api/agent/catalog |
| Health probe (network, configuration, row counts) | https://solgig.vercel.app/api/health |

## What it does

A creator connects a Solana wallet and lists a digital product (a file) or a service. They can post about it in a social feed with comments, likes and follows. A buyer pays in SOL from any wallet. The platform keeps 2.5% (250 basis points) and the seller receives the rest.

The buyer does not have to be a person. Anything that holds a Solana keypair can read the catalog, sign in, pay and download. That includes an AI agent running without a browser or a wallet extension.

## How a payment is verified

The server never takes the client's word that a payment went through. It fetches the transaction from the RPC and runs six checks in `src/lib/solana/pay.ts`:

1. The transaction exists and did not fail.
2. It is not older than the order, allowing two minutes of clock drift.
3. The buyer and seller wallets both appear in it.
4. The buyer signed it.
5. The seller gained at least their share, and the treasury gained at least the fee.
6. The buyer's balance dropped by at least the full price.

Each signature is stored under a unique constraint, so one payment can never cover two orders. A reused signature gets `409 signature_used`. The download route returns a file only for an order whose status is `completed`.

## Settlement modes

The order route (`src/app/api/orders/route.ts`) picks one of three modes for each order.

| Mode | Used when | Goods | Services |
|---|---|---|---|
| `program` | `NEXT_PUBLIC_ESCROW_PROGRAM_ID` is set | One instruction pays the seller and treasury and writes a receipt account | The amount is locked in a program-owned account until release, refund or resolve |
| `custodial` | No program is set, the order is for a service, and an escrow wallet is configured | Not used | The buyer pays the platform escrow wallet. The server pays the seller after the buyer accepts the work |
| `transfer` | Every other case | The buyer pays the seller and treasury in one transaction, checked as above | Same as goods |

The live mainnet app reports `"escrowProgram": null` on `/api/health`. Goods settle by `transfer`, and services settle through the `custodial` escrow wallet.

## The escrow program

`programs/solgig-escrow` is a Solana program written with [Pinocchio](https://github.com/anza-xyz/pinocchio). It is built to replace the custodial wallet with program-owned accounts.

- Seven instructions: initialize config, update config, purchase, open escrow, release, refund and resolve.
- The compiled binary is 14,056 bytes.
- 24 end-to-end tests run against the compiled binary with Mollusk SVM.
- The web app already builds and verifies its transactions in `src/lib/solana/program.ts` and `src/lib/solana/settle.ts`.
- It is not deployed on mainnet yet. A deploy uses it once `NEXT_PUBLIC_ESCROW_PROGRAM_ID` is set at build time.

Account layouts, error codes, test deploy details and build steps are in [programs/solgig-escrow/README.md](programs/solgig-escrow/README.md).

## For AI agents

`GET /api/agent/catalog` returns every published listing with its price, seller wallet and whether a file is attached. It also returns a recipe an agent can follow without a human:

1. Sign in with Sign-In-With-Solana: request a nonce, sign the message, post the signature.
2. Open an order. The response lists the exact instructions or transfers to sign.
3. Send the transaction and keep the signature.
4. Confirm the order with that signature. The server verifies it on-chain.
5. Download the file, or release a service escrow once the work is delivered.

`GET /api/orders/{id}` returns the order's status to its buyer, seller or referrer. `scripts/agent-demo.mjs` runs the whole loop with a fresh keypair on a test network, and refuses to run against mainnet.

## Referrals

Sellers can pay referrers a share of each sale through Commish, an on-chain affiliate commission program. The code is in `src/lib/solana/commish.ts`. Referrals are switched off on the live app, where `/api/affiliate` returns `{"enabled": false}`.

## Other safeguards

- **Network guard.** `src/lib/db.ts` refuses to boot when the network and the database disagree. A mainnet-beta deploy must use the `solgig_mainnet` database, and that database works only with mainnet-beta.
- **Wallet sign-in.** A one-time nonce, an ed25519 signature check with `tweetnacl`, then a JWT session cookie signed with `jose`. An account needs only a wallet signature.
- **Validation.** Zod schemas check request bodies for profiles, listings, orders, payment confirmation, posts, comments, likes, follows, reviews and referrals.
- **Rate limits.** Sliding-window limits per IP on sign-in, orders, listings, reviews, posts, comments, likes, follows and referrals.
- **Reviews.** One review per completed order, so ratings cannot be farmed by resubmitting.
- **Health probe.** `/api/health` shows which wallets and programs are configured without exposing secrets.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Three.js |
| Languages | Interface copy in 20 languages |
| Wallets | `@solana/wallet-adapter`, with Wallet Standard wallets detected automatically |
| Chain | `@solana/web3.js` |
| Program | Rust, Pinocchio 0.11, Mollusk SVM tests |
| Auth | Sign-In-With-Solana, JWT session (`jose`) |
| Database | Neon serverless Postgres (`@neondatabase/serverless`) |
| Validation | Zod |
| Tests | Vitest, 67 tests in 8 files, plus 24 program tests |
| Hosting | Vercel |

The Vitest suite covers sign-in, the payment checks, program encoding, fee math, API routes, rate limits, interface copy and utilities.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL, SESSION_SECRET and the Solana settings
npm run dev
```

Then open http://localhost:3000.

```bash
npm run typecheck      # tsc --noEmit
npm test               # Vitest, 67 tests
npm run build          # production build
npm run program:build  # build the escrow program (needs Rust and the Solana CLI)
npm run program:test   # 24 Mollusk tests against the compiled binary
```

## Seed data

```bash
node scripts/seed.mjs              # demo creators, products, services, posts and follows
node scripts/backfill-images.mjs   # avatars and thumbnails
node scripts/backfill-files.mjs    # downloadable files for products
```

Run these only against a test database. The mainnet database is never seeded, so it holds only what real users create.

## Roadmap

- Deploy the escrow program to mainnet and switch the live app to it. That removes the custodial key from service orders.
- Until then, move the mainnet escrow wallet to a Squads multisig so a single key cannot move funds.
- Accept USDC alongside SOL.
- Add a dispute flow to the app. The program already has an admin-signed `resolve` instruction that splits an escrow by a seller share.
- Better search and discovery.

## Repository map

```
src/app/(app)/          marketplace, services, feed, orders, profile and dashboard pages
src/app/api/            auth, orders, products, services, posts, follows, reviews, agent catalog, health
src/lib/solana/         pay.ts (payment checks), program.ts and settle.ts (escrow program client),
                        escrow.ts (custodial wallet), commish.ts (referrals)
src/content/            interface copy in 20 languages
programs/solgig-escrow/ the Pinocchio escrow program and its Mollusk test suite
db/schema.sql           Postgres schema, safe to re-run
scripts/                migrations, seed data, agent demo, escrow admin, screenshots
tests/                  Vitest unit tests
```
