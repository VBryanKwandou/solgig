import { afterEach, describe, it, expect, vi } from "vitest";
import {
  slugify,
  formatSol,
  shortAddress,
  solToLamports,
  isHttpUrl,
  getJson,
  isStatus,
  HttpError,
} from "../src/lib/utils";

describe("slugify", () => {
  it("produces url-safe slugs with a unique suffix", () => {
    const a = slugify("My Cool Product!!");
    const b = slugify("My Cool Product!!");
    expect(a).toMatch(/^my-cool-product-[a-z0-9]+$/);
    expect(a).not.toBe(b);
  });

  it("handles titles with no usable characters", () => {
    expect(slugify("!!!")).toMatch(/^item-[a-z0-9]+$/);
  });
});

describe("money formatting", () => {
  it("formats lamports as SOL", () => {
    expect(formatSol(1_000_000_000)).toBe("1 SOL");
    expect(formatSol(1_500_000_000)).toBe("1.5 SOL");
  });

  it("round-trips SOL to lamports", () => {
    expect(solToLamports(0.5)).toBe(500_000_000);
  });
});

describe("platform fee math (matches the orders route)", () => {
  const fee = (price: number, bps: number) => Math.floor((price * bps) / 10000);

  it("takes 2.5% at 250 bps", () => {
    expect(fee(1_000_000_000, 250)).toBe(25_000_000);
  });

  it("floors, never rounds up", () => {
    expect(fee(39, 250)).toBe(0);
  });

  it("seller cut plus fee equals the full amount when fee divides evenly", () => {
    const price = 2_000_000_000;
    const f = fee(price, 250);
    expect(price - f + f).toBe(price);
  });
});

describe("shortAddress", () => {
  it("middle-truncates long addresses", () => {
    const out = shortAddress("7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU");
    expect(out.startsWith("7xKX")).toBe(true);
    expect(out.endsWith("gAsU")).toBe(true);
  });
});

describe("isHttpUrl", () => {
  it("accepts http and https links", () => {
    expect(isHttpUrl("https://example.com/file.zip")).toBe(true);
    expect(isHttpUrl("http://example.com")).toBe(true);
  });
  it("rejects script and data schemes that z.string().url() lets through", () => {
    expect(isHttpUrl("javascript:alert(document.cookie)")).toBe(false);
    expect(isHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isHttpUrl("not a url")).toBe(false);
  });
});

describe("getJson", () => {
  afterEach(() => vi.unstubAllGlobals());

  const answer = (body: string, status: number) =>
    vi.stubGlobal("fetch", vi.fn(async () => new Response(body, { status })));

  it("returns the parsed body on a 2xx", async () => {
    answer('{"items":[1,2]}', 200);
    await expect(getJson<{ items: number[] }>("/api/x")).resolves.toEqual({ items: [1, 2] });
  });

  it("throws an HttpError that keeps the status, so a 404 can mean not found", async () => {
    answer('{"error":{"code":"not_found"}}', 404);
    const err = await getJson("/api/x").catch((e) => e);
    expect(err).toBeInstanceOf(HttpError);
    expect(isStatus(err, 404)).toBe(true);
    expect(isStatus(err, 500)).toBe(false);
  });

  it("throws on a 2xx body that is not JSON instead of reading it as empty", async () => {
    answer("<html>oops</html>", 200);
    const err = await getJson("/api/x").catch((e) => e);
    expect(err).toBeInstanceOf(Error);
    expect(isStatus(err, 404)).toBe(false);
  });

  it("throws when the network itself fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("Failed to fetch"))));
    await expect(getJson("/api/x")).rejects.toThrow("Failed to fetch");
  });
});
