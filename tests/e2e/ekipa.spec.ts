// Widok /ekipa-eha/ („Zespół" w menu; Etap 4.4 cz. 1, docs/analiza-ekipa.md
// §3; treść wg poprawek klienta 2026-12) — kontrakty: SSR bez JS (pełna
// treść w HTML-u), BRAK zwijanych akapitów (zdjęte z biogramów i sekcji
// w poprawkach klienta — teksty są krótkie; CollapsibleText żyje dalej na
// /oferta/ i /tradycja-i-ekologia/), navbar
// tone="dark" (krem nad ciemnym hero → atrament po stanie solid,
// progi z nav-config), CTA, reveale za bramką js-motion, dryf tła
// papieru (PaperBackdrop), strażnik natywnego scrolla (D-Q1)
// i kontrakt breakpointu CONTENT_DESKTOP_MIN_PX.
import { expect, test, type Page } from "@playwright/test";
import { NAV_SOLID_HERO_PAD_PX } from "../../src/components/navbar/nav-config";
import { CONTENT_DESKTOP_MIN_PX } from "../../src/components/sections/content-config";
import { PAPER_BG_SPEED } from "../../src/components/sections/home/home-config";
import { CONTACT_PATH, EKIPA_PATH } from "../../src/lib/routes";
import { expectBreakpointFlip } from "../helpers/breakpoint";
import {
  collectPageIssues,
  usePreviewGuard,
  useChromium1920Only,
} from "../helpers/guards";
import { gotoReady, scrollPageTo, settle } from "../helpers/scroll";

usePreviewGuard();

const PATH = EKIPA_PATH;

/** Wysokość hero ([data-navref]) w dokumencie. */
const heroH = (page: Page) =>
  page.evaluate(
    () => document.querySelector<HTMLElement>("[data-navref]")!.offsetHeight,
  );

// ── SSR: treść kompletna bez JS (zwijanie nie może zabierać treści) ──
test.describe("bez JS strona jest kompletna treściowo", () => {
  test.use({ javaScriptEnabled: false });

  test("h1, nagłówki i pełne akapity w SSR", async ({ page }) => {
    await page.goto(PATH, { waitUntil: "domcontentloaded" });
    await expect(page.locator("main h1")).toHaveText("Zespół Pracowni EHa");
    for (const h2 of [
      "Łukasz",
      "Maciek",
      "Jak to się zaczęło?",
      "Wiedza o konstrukcji, doświadczenie w renowacji",
    ]) {
      await expect(
        page.locator("main h2").filter({ hasText: h2 }),
      ).toBeVisible();
    }
    // podtytuły biogramów (dawne nagłówki) pod imieniem
    await expect(page.locator(".bio-sub")).toHaveText([
      "Od sieci korporacyjnych do konstrukcji słupowo-ryglowych",
      "Geologiczna precyzja i zrozumienie materii",
    ]);
    // końcówki akapitów widoczne w całości
    await expect(page.getByText("murowanie ścian kamiennych")).toBeVisible();
    await expect(
      page.getByText("konstrukcje szkieletowe oraz zrębowe."),
    ).toBeVisible();
    await expect(page.getByText("doskonalimy umiejętności.")).toBeVisible();
  });
});

// ── meta i higiena strony (jeden profil desktop) ──
test.describe(`${PATH}: meta i treść (jeden profil)`, () => {
  useChromium1920Only("meta i higiena strony nie zależą od profilu");

  test("strona ładuje się bez błędów konsoli i 404", async ({ page }) => {
    const issues = collectPageIssues(page);
    await gotoReady(page, PATH);
    await settle(page);
    expect(issues()).toEqual([]);
  });

  test("CTA nad stopką prowadzi na kontakt", async ({ page }) => {
    await gotoReady(page, PATH);
    await expect(page.locator(".eka-cta-in a")).toHaveAttribute(
      "href",
      CONTACT_PATH,
    );
  });
});

// ── navbar tone="dark": krem nad hero, atrament po stanie solid ──
test("navbar: kremowy nad ciemnym hero, atramentowy po zjechaniu za próg", async ({
  page,
}) => {
  await gotoReady(page, PATH);
  const hdr = page.locator("[data-nav]");
  // burger (mobile) i linki (desktop) dziedziczą --hdr-ink z .hdr —
  // wystarczy zmierzyć kolor burgera (jest w DOM na obu progach).
  // Odczyt przez expect.poll: krem↔atrament ma transition 0.3 s,
  // a WebKit na wolnym runnerze zdejmuje data-solid z opóźnieniem —
  // jednorazowy odczyt łapał kolor w POŁOWIE tranzycji (incydent CI
  // 2026-08-24: rgb(192, 186, 176) zamiast kremu).
  const inkOf = () =>
    page.evaluate(() =>
      getComputedStyle(document.querySelector(".mbtn")!).getPropertyValue(
        "color",
      ),
    );
  await expect(hdr).toHaveAttribute("data-tone", "dark");
  await expect(hdr).not.toHaveAttribute("data-solid");
  await expect.poll(inkOf).toBe("rgb(245, 239, 227)");

  const h = await heroH(page);
  // tuż PRZED progiem (heroH - pad) — wciąż przezroczysty krem
  await scrollPageTo(page, h - NAV_SOLID_HERO_PAD_PX - 24);
  await expect(hdr).not.toHaveAttribute("data-solid");
  // tuż ZA progiem — solid: papierowe tło + atramentowa treść paska
  await scrollPageTo(page, h - NAV_SOLID_HERO_PAD_PX + 24);
  await expect(hdr).toHaveAttribute("data-solid");
  await expect(page.locator(".hdr-bg")).toHaveCSS("opacity", "1");
  await expect.poll(inkOf).toBe("rgb(33, 29, 24)");
  // powrót na górę przywraca krem
  await scrollPageTo(page, 0);
  await expect(hdr).not.toHaveAttribute("data-solid");
  await expect.poll(inkOf).toBe("rgb(245, 239, 227)");
});

// ── bez zwijanych akapitów (poprawki klienta 2026-12) ──
test("biogramy i sekcje nie są zwijane — pełny tekst na obu progach", async ({
  page,
}) => {
  await gotoReady(page, PATH);
  await expect(page.locator("[data-clp]")).toHaveCount(0);
  await expect(page.locator("[data-clp-btn]")).toHaveCount(0);
  const tail = page.getByText("konstrukcje szkieletowe oraz zrębowe.");
  await tail.scrollIntoViewIfNeeded();
  await expect(tail).toBeVisible();
});

// ── reveal płyty po dojechaniu (bramka js-motion, mobile) ──
// Sonda siedziała na kickerze „SIEĆ MISTRZÓW"; po jego usunięciu
// (poprawki klienta) pierwszym [data-rev] płyty jest h2.
test("reveal nagłówka płyty odpala po dojechaniu scrollem", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "reveale [data-rev] istnieją tylko w układzie mobile");
  await gotoReady(page, PATH);
  const kick = page.locator(".eka-plate-siec .eka-plate-t h2");
  await expect(kick).toHaveCSS("opacity", "0");
  await kick.scrollIntoViewIfNeeded();
  await settle(page, 400);
  await expect(kick).toHaveCSS("opacity", "1");
});

// ── dryf tła papieru (PaperBackdrop): jak `/` i /realizacje/ ──
test("tło papieru dryfuje wolniej niż treść (desktop)", async ({
  page,
  isMobile,
}) => {
  test.skip(
    !!isMobile,
    "dryf tła jest desktop-only — mobile scrolluje 1:1 z treścią (eksport)",
  );
  await gotoReady(page, PATH);
  await scrollPageTo(page, 600);
  const drift = await page.evaluate((speed) => {
    const tex = document.querySelector<HTMLElement>("[data-paper-tex]")!;
    const m = new DOMMatrixReadOnly(getComputedStyle(tex).transform);
    const period = window.innerWidth * Number(tex.dataset.ratio);
    return {
      ty: m.m42,
      expected: -((window.scrollY * speed) % period),
      fixed: getComputedStyle(tex).position,
    };
  }, PAPER_BG_SPEED);
  expect(drift.fixed).toBe("fixed");
  expect(Math.abs(drift.ty - drift.expected)).toBeLessThanOrEqual(1);
});

// ── strażnik D-Q1: scroll natywny, bez wygładzacza ──
test("scroll jest natywny — bez biblioteki wygładzającej", async ({
  page,
  isMobile,
}) => {
  test.skip(!!isMobile, "mouse.wheel nie istnieje w profilach dotykowych");
  await gotoReady(page, PATH);
  await settle(page, 300);
  expect(await page.evaluate(() => "__lenis" in window)).toBe(false);

  const before = await page.evaluate(() => Math.round(window.scrollY));
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 600);
  await settle(page, 250);
  expect(await page.evaluate(() => Math.round(window.scrollY))).toBeGreaterThan(
    before,
  );
});

// ── kontrakt progu (sections.md: stała + @media w parze) ──
test("próg desktopowy: warianty przełączają się dokładnie na CONTENT_DESKTOP_MIN_PX", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1920",
    "kontrakt progu — jeden profil desktop (test sam zmienia szerokość)",
  );
  await gotoReady(page, PATH);
  await expectBreakpointFlip(
    page,
    CONTENT_DESKTOP_MIN_PX,
    {
      rycM: ".eka-int-rycm",
      rycD: ".eka-int-ryc1",
      kolekD: ".s1-kolek-d",
    },
    { rycM: "block", rycD: "none", kolekD: "none" },
    { rycM: "none", rycD: "block", kolekD: "block" },
  );
});
