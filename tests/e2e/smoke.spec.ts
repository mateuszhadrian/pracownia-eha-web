// Minimalny smoke (@prod-smoke): strona wstaje, hero renderuje, brak
// błędów konsoli. PL-only (eha). Ten sam kod biega w E2E na preview i po
// deployu przeciw produkcji: pnpm test:smoke:prod (BASE_URL).
// Selektory celowo ogólne (main h1) — mają przetrwać wymianę szkieletu
// Etapu 0 na docelowe widoki bez edycji smoke'a. Od Etapu 5 dochodzi
// asercja samego formularza (.kt-form) — to on jest sensem tej trasy.
import { expect, test } from "@playwright/test";
import {
  LEGACY_KOMPETENCJE_PATH,
  OFERTA_PATH,
  workDetailPath,
} from "../../src/lib/routes";
import { collectPageIssues } from "../helpers/guards";
import { readRealizacje } from "../helpers/realizacje";

test.describe("smoke", { tag: "@prod-smoke" }, () => {
  test("/ wstaje: 200, lang=pl, hero renderuje, bez błędów konsoli", async ({
    page,
  }) => {
    const issues = collectPageIssues(page);
    const res = await page.goto("/", { waitUntil: "networkidle" });
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "pl");
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("main h1")).not.toBeEmpty();
    expect(issues()).toEqual([]);
  });

  test("/kontakt/ wstaje: 200, formularz w DOM", async ({ page }) => {
    // Podstrona z formularzem — deploy musi ją serwować; sam endpoint
    // sonduje osobny test niżej.
    const res = await page.goto("/kontakt/", { waitUntil: "networkidle" });
    expect(res?.status()).toBe(200);
    await expect(page.locator("main h1")).toBeAttached();
    await expect(page.locator(".kt-form")).toBeAttached();
    // E9: 4 pola wszędzie (5. pole desktopu eksportu = pomyłka designu)
    await expect(page.locator(".kt-f")).toHaveCount(4);
  });

  test("nieistniejący adres: status 404 i strona 404 (nie soft-404)", async ({
    request,
  }) => {
    // Bez dist/404.html Cloudflare Pages odpowiada stroną główną z kodem
    // 200 — ten test pilnuje, że na deployu działa prawdziwe 404.
    const res = await request.get("/nie-ma-takiej-strony-smoke/");
    expect(res.status()).toBe(404);
    const html = await res.text();
    expect(html).toContain("Strona o podanym adresie nie istnieje");
    expect(html).toContain('name="robots" content="noindex"');
  });

  test("podstrona realizacji: 200, detal w HTML, podgląd linku to obraz", async ({
    request,
  }) => {
    // Sesja linków: stały adres /realizacje/<plik>/ rozsyłany przez klienta.
    // og:image idzie przez /cdn-cgi/image (TYLKO produkcja) — sprawdzamy
    // content-type, nie samo 200 (lekcja Etapu 6: Pages odpowiada 200
    // także HTML-em). Lokalnie /cdn-cgi nie istnieje → część obrazkowa
    // wyłącznie na deployu (BASE_URL).
    const first = readRealizacje<{ order: number }>()[0];
    test.skip(!first, "brak realizacji w kolekcji — brak podstron");
    const res = await request.get(workDetailPath(first.slug));
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain(`data-work-detail="${first.slug}"`);
    const og = /property="og:image" content="([^"]+)"/.exec(html)?.[1];
    expect(og).toBeTruthy();
    if (process.env.BASE_URL) {
      const img = await request.get(og!);
      expect(img.status()).toBe(200);
      expect(img.headers()["content-type"]).toContain("image/jpeg");
    }
  });

  test("stary adres Kompetencji przekierowuje 301 na /oferta/", async ({
    request,
  }) => {
    // public/_redirects wykonuje WYŁĄCZNIE Cloudflare Pages — lokalny
    // preview serwuje sam dist (regułę pilnuje tests/unit/redirects.test.ts).
    test.skip(
      !process.env.BASE_URL,
      "przekierowania działają tylko na deployu",
    );
    for (const path of [
      LEGACY_KOMPETENCJE_PATH,
      LEGACY_KOMPETENCJE_PATH.replace(/\/$/, ""),
    ]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status(), path).toBe(301);
      expect(new URL(res.headers()["location"], "https://x").pathname).toBe(
        OFERTA_PATH,
      );
    }
  });

  test("kluczowe zasoby odpowiadają", async ({ request }) => {
    for (const path of ["/favicon.svg", "/site.webmanifest", "/og-image.png"]) {
      const res = await request.get(path);
      expect(res.ok(), path).toBe(true);
    }
  });

  test("POST /api/kontakt z honeypotem → 200 bez wysyłki maila", async ({
    request,
  }, testInfo) => {
    // Pages Function żyje tylko na deployu Cloudflare — lokalny preview
    // serwuje sam dist (kontrakt: docs/contact-me-form-analysis-implementation.md §10).
    test.skip(
      !process.env.BASE_URL,
      "endpoint istnieje tylko na deployu (BASE_URL)",
    );
    // Jedna sonda, nie 6: reguła WAF kontakt-form-burst blokuje serie
    // POST-ów z jednego IP (>3/10 s) — probe per projekt by ją strącał.
    test.skip(
      testInfo.project.name !== "chromium-1920",
      "sonda endpointu niezależna od przeglądarki — wystarczy raz",
    );
    // Wypełniony honeypot = ścieżka bot-trap: funkcja odpowiada 200 i CICHO
    // odrzuca PRZED wysyłką przez Resend — sonda nie generuje maili.
    const res = await request.post("/api/kontakt", {
      multipart: {
        // kontrakt pól E9 (Etap 5): jedno pole `contact` + `place`
        name: "Prod Smoke",
        contact: "prod-smoke@example.com",
        place: "",
        message: "Sonda żywotności endpointu — honeypot celowo wypełniony.",
        firma: "smoke-probe-bot-trap",
        elapsed: "10000",
        lang: "pl",
        "cf-turnstile-response": "",
      },
    });
    expect(res.status()).toBe(200);
  });
});
