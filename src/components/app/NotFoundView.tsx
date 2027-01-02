"use client";

import Link from "next/link";
import { LogoLockup } from "@/components/brand/Logo";
import { useCopy } from "@/lib/i18n";

export default function NotFoundView() {
  const copy = useCopy();
  const t = copy.pages.notFound;
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 60% 50% at 50% 45%, black 20%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse 60% 50% at 50% 45%, black 20%, transparent 70%)",
          opacity: 0.5,
        }}
      />
      <div className="relative">
        <Link href="/" aria-label="SolGig home" className="inline-block">
          <LogoLockup />
        </Link>
        <p
          className="mt-10 font-mono text-xs font-medium uppercase tracking-[0.18em]"
          style={{ color: "var(--brand-mint)" }}
        >
          404
        </p>
        <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="mx-auto mt-3 max-w-md text-[var(--text-mut)]">{t.body}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full px-6 py-3 text-sm font-semibold text-[var(--on-brand)]"
            style={{ background: "var(--brand-grad)" }}
          >
            {t.home}
          </Link>
          <Link
            href="/marketplace"
            className="rounded-full border px-6 py-3 text-sm font-medium transition-colors hover:bg-[var(--surface)]"
          >
            {copy.pages.orders.browse}
          </Link>
        </div>
      </div>
    </main>
  );
}
