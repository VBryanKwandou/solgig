import { describe, it, expect } from "vitest";
import { en, id, type Copy } from "../src/content/copy";
import { ar } from "../src/content/locales/ar";
import { de } from "../src/content/locales/de";
import { es } from "../src/content/locales/es";
import { fr } from "../src/content/locales/fr";
import { hi } from "../src/content/locales/hi";
import { it as itLocale } from "../src/content/locales/it";
import { ja } from "../src/content/locales/ja";
import { ko } from "../src/content/locales/ko";
import { ms } from "../src/content/locales/ms";
import { nl } from "../src/content/locales/nl";
import { pl } from "../src/content/locales/pl";
import { pt } from "../src/content/locales/pt";
import { ru } from "../src/content/locales/ru";
import { th } from "../src/content/locales/th";
import { tr } from "../src/content/locales/tr";
import { uk } from "../src/content/locales/uk";
import { vi } from "../src/content/locales/vi";
import { zh } from "../src/content/locales/zh";
import { readFileSync } from "node:fs";

// i18n.tsx holds JSX, so read its locale list as text instead of importing it.
const LOCALES = [...readFileSync(new URL("../src/lib/i18n.tsx", import.meta.url), "utf8").matchAll(/\{ code: "([a-z]{2})"/g)].map((m) => ({ code: m[1] }));

const ALL: Record<string, Copy> = {
  en, id, ar, de, es, fr, hi, it: itLocale, ja, ko, ms, nl, pl, pt, ru, th, tr, uk, vi, zh,
};

const links = (c: Copy) => c.footer.columns.flatMap((col) => col.links.map((l) => l.href));

describe("locale dictionaries", () => {
  it("cover every language in the switcher", () => {
    expect(Object.keys(ALL).sort()).toEqual(LOCALES.map((l) => l.code).sort());
  });

  it("keep the footer links identical to English", () => {
    for (const [code, c] of Object.entries(ALL)) {
      expect(links(c), code).toEqual(links(en));
    }
  });

  it("point the source link at the public repository", () => {
    expect(links(en)).toContain("https://github.com/VBryanKwandou/solgig");
    for (const href of links(en)) expect(href).not.toMatch(/bryankwandou\/|solgig-mainnet\.vercel\.app/);
  });

  it("fill in the 404 page and the search miss message", () => {
    for (const [code, c] of Object.entries(ALL)) {
      for (const s of [c.pages.notFound.title, c.pages.notFound.body, c.pages.notFound.home, c.pages.market.noMatch]) {
        expect(s.trim().length, code).toBeGreaterThan(0);
      }
    }
  });

  it("describe the live site as mainnet only in English", () => {
    const landing = JSON.stringify([en.hero, en.proof, en.agents, en.trust, en.feed.sub, en.landing, en.footer]);
    expect(landing).not.toMatch(/devnet|both networks/i);
  });
});
