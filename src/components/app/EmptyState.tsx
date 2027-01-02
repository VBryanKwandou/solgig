"use client";

import Link from "next/link";

const ICONS = {
  bag: "M5.5 8h13l-1 12.5h-11z M9 8V6.5a3 3 0 0 1 6 0V8",
  calendar: "M4 6h16v14H4z M4 10h16 M8.5 3.5v4 M15.5 3.5v4",
  chat: "M4 5h16v11H9l-5 4z M8 9.5h8 M8 12.5h5",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z M15.5 15.5L20 20",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M15.5 8.5l-2 5-5 2 2-5z",
  alert: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7.5v5.5 M12 16.5v.01",
} as const;

export type EmptyAction = { href: string; label: string; primary?: boolean };

/**
 * A quiet block for pages with nothing to show yet: one icon, the message,
 * and the next step. Internal routes use Link; API and outside URLs use <a>.
 */
export function EmptyState({
  icon,
  message,
  actions = [],
  className = "mt-8",
}: {
  icon: keyof typeof ICONS;
  message: string;
  actions?: EmptyAction[];
  className?: string;
}) {
  return (
    <div
      className={`${className} flex flex-col items-center rounded-[var(--radius-md)] border border-dashed px-6 py-14 text-center`}
      style={{ background: "var(--surface)" }}
    >
      <span
        aria-hidden
        className="grid h-12 w-12 place-items-center rounded-2xl border"
        style={{ color: "var(--brand-mint)", background: "var(--bg)" }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d={ICONS[icon]} />
        </svg>
      </span>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-mut)]">{message}</p>
      {actions.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {actions.map((a) => {
            const cls = a.primary
              ? "rounded-full px-5 py-2.5 text-sm font-semibold text-[var(--on-brand)]"
              : "rounded-full border px-5 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]";
            const style = a.primary ? { background: "var(--brand-grad)" } : undefined;
            return a.href.startsWith("/api/") || a.href.startsWith("http") ? (
              <a key={a.href} href={a.href} className={cls} style={style}>
                {a.label}
              </a>
            ) : (
              <Link key={a.href} href={a.href} className={cls} style={style}>
                {a.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
