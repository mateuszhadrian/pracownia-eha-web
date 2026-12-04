// Kontrakt public/_redirects (Cloudflare Pages): stary adres podstrony
// „Kompetencje i technologie" prowadzi na /oferta/ kodem 301 (poprawki
// klienta 2026-12 — linki w sieci i wyniki Google nie mogą kończyć się
// na 404). Lokalny `astro preview` przekierowań nie wykonuje, więc
// zachowanie na deployu sprawdza smoke.spec.ts (BASE_URL); tu pilnujemy
// samej reguły — przy okazji, że NIE ma przekierowań poza tą parą
// (routes.ts: „BEZ redirectów między wariantami mobile/desktop").
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LEGACY_KOMPETENCJE_PATH, OFERTA_PATH } from "../../src/lib/routes";

const rules = readFileSync("public/_redirects", "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => l.split(/\s+/));

describe("public/_redirects", () => {
  it("stary adres Kompetencji (z ukośnikiem i bez) → /oferta/ 301", () => {
    const legacy = LEGACY_KOMPETENCJE_PATH.replace(/\/$/, "");
    for (const from of [legacy, `${legacy}/`]) {
      expect(rules, from).toContainEqual([from, OFERTA_PATH, "301"]);
    }
  });

  it("żadnych innych reguł (serwis nie przekierowuje wariantów stron)", () => {
    expect(rules).toHaveLength(2);
  });

  it("cel przekierowania to istniejąca podstrona", () => {
    const page = OFERTA_PATH.replace(/^\/|\/$/g, "");
    expect(() => readFileSync(`src/pages/${page}.astro`)).not.toThrow();
  });
});
