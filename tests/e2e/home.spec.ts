// Strona główna (Etap 4.2, docs/analiza-home.md §4) — kontrakty widoku:
// SSR bez JS (pełna treść w HTML-u), [data-navref] steruje stanem „solid"
// paska (4.1 czekał na hero), nawigacja CTA hero i pasków zajawek,
// zajawka realizacji z kolekcji (odporna na liczbę wpisów) OTWIERAJĄCA
// detal w miejscu (korekta Mateusza — unieważnia analiza-realizacje
// §2 pkt 4), sloty
// telefonów 06 (antyscraping D-CH5), reveale za bramką js-motion,
// strażnik „scroll jest natywny" (D-Q1 — wraca ze specami widoków)
// i kontrakt breakpointu HOME_DESKTOP_MIN_PX.
import { expect, test, type Page } from "@playwright/test";
import {
  HOME_DESKTOP_MIN_PX,
  HOME_REALIZACJE_MAX,
  PAPER_BG_SPEED,
} from "../../src/components/sections/home/home-config";
import { NAV_SOLID_HERO_PAD_PX } from "../../src/components/navbar/nav-config";
import { OFERTA_SECTIONS, ofertaSectionHref } from "../../src/lib/oferta";
import {
  CONTACT_PATH,
  EKIPA_PATH,
  OFERTA_PATH,
  OBSLUGA_PATH,
  TRADYCJA_PATH,
  WORK_INDEX_PATH,
  workDetailPath,
} from "../../src/lib/routes";
import { expectBreakpointFlip } from "../helpers/breakpoint";
import { usePreviewGuard } from "../helpers/guards";
import { readRealizacje } from "../helpers/realizacje";
import { gotoReady, scrollPageTo, settle } from "../helpers/scroll";

usePreviewGuard();

const PATH = "/";

// Zajawka 02 czyta kolekcję (analiza H1) — panel pozwala usunąć wszystkie
// wpisy i strona to przeżywa (pusta zajawka = stan dopuszczalny); sygnałem
// braku treści jest kontrakt CMS w tests/unit/cms-contract.test.ts.
const ENTRIES = readRealizacje<{
  order: number;
  slug: string;
  title: string;
}>();
const WPISY = ENTRIES.length;
/** Ile kart pokazuje zajawka — tyle samo templatów detalu i tyle liczy
 *  projnav (kontekst zajawki, NIE pełnej listy jak na /realizacje/). */
const KART = Math.min(HOME_REALIZACJE_MAX, WPISY);
const BRAK_REALIZACJI = WPISY === 0;
const POWOD_BRAKU = "brak realizacji w kolekcji — zajawka nie ma kart";

/** Wysokość hero ([data-navref]) w dokumencie. */
const heroH = (page: Page) =>
  page.evaluate(
    () => document.querySelector<HTMLElement>("[data-navref]")!.offsetHeight,
  );

// ── SSR: treść kompletna bez JS (motion-gate nie może zabierać treści) ──
test.describe("bez JS strona jest kompletna treściowo", () => {
  test.use({ javaScriptEnabled: false });

  test("h1, nagłówki 5 zajawek i linki CTA są w SSR i widoczne", async ({
    page,
  }) => {
    await page.goto(PATH, { waitUntil: "domcontentloaded" });
    await expect(page.locator("main h1")).toHaveText(
      "Kompleksowe remonty starych domów",
    );
    for (const h2 of [
      "Nasze realizacje",
      "Oferta",
      "Zespół Pracowni EHa",
      "Tradycja i ekologia",
      "Kontakt",
    ]) {
      // ten sam tekst h2 renderują oba warianty — wystarczy widoczny pierwszy
      await expect(
        page.locator("main h2").filter({ hasText: h2 }).first(),
      ).toBeVisible();
    }
    // CTA hero (bez JS zwykła nawigacja)
    await expect(page.locator(".cta-fill")).toHaveAttribute(
      "href",
      CONTACT_PATH,
    );
    // kolejność sekcji wg klienta (2026-12): hero → Realizacje → Oferta →
    // Zespół → Tradycja → Kontakt; zajawka „Obsługa budowy" wcielona
    // w Ofertę (oś etapów), więc /obsluga-budowy/ nie ma tu linku
    const order = await page
      .locator("main.home > section")
      .evaluateAll((els) =>
        els.map((el) => el.classList[el.classList.length - 1]),
      );
    expect(order).toEqual(["hero", "re", "km", "ek", "td", "kt"]);
    await expect(page.locator(`a[href="${OBSLUGA_PATH}"]`)).toHaveCount(0);
    // sloty telefonów bez JS ZOSTAJĄ ukryte (antyscraping — numery składa JS)
    for (const slot of await page.locator(".home a[data-tel]").all()) {
      await expect(slot).toBeHidden();
    }
  });
});

// ── [data-navref]: pasek przezroczysty nad hero, solid po zjechaniu.
// Papierowe tło (.hdr-bg) działa na OBU progach — korekta 4.2 (glow
// mobile z 4.1 wycięty na rzecz twardej krawędzi jak na desktopie). ──
test("navbar: przezroczysty na górze, data-solid + tło po zjechaniu za hero", async ({
  page,
}) => {
  await gotoReady(page, PATH);
  const hdr = page.locator("[data-nav]");
  const bg = page.locator(".hdr-bg");
  await expect(hdr).not.toHaveAttribute("data-solid");
  await expect(bg).toHaveCSS("opacity", "0");

  const h = await heroH(page);
  // tuż PRZED progiem (heroH - pad) — wciąż przezroczysty
  await scrollPageTo(page, h - NAV_SOLID_HERO_PAD_PX - 24);
  await expect(hdr).not.toHaveAttribute("data-solid");
  // tuż ZA progiem — solid z papierowym tłem (fade 0.3 s → poll)
  await scrollPageTo(page, h - NAV_SOLID_HERO_PAD_PX + 24);
  await expect(hdr).toHaveAttribute("data-solid");
  await expect(bg).toHaveCSS("opacity", "1");
  // powrót na górę zdejmuje stan i tło
  await scrollPageTo(page, 0);
  await expect(hdr).not.toHaveAttribute("data-solid");
  await expect(bg).toHaveCSS("opacity", "0");
});

// ── hero wypełnia pierwszy ekran (mobile: 100svh − pasek; H3) ──
test("hero zaczyna się pod paskiem i domyka pierwszy ekran", async ({
  page,
}) => {
  await gotoReady(page, PATH);
  const geo = await page.evaluate(() => {
    const hero = document
      .querySelector<HTMLElement>("[data-navref]")!
      .getBoundingClientRect();
    const hdrH = document
      .querySelector<HTMLElement>("[data-nav]")!
      .getBoundingClientRect().height;
    return {
      top: Math.round(hero.top),
      bottom: Math.round(hero.bottom),
      hdrH: Math.round(hdrH),
      vh: window.innerHeight,
    };
  });
  expect(geo.top).toBe(geo.hdrH);
  // treść może hero POWIĘKSZYĆ (niskie okna) — nigdy skrócić
  expect(geo.bottom).toBeGreaterThanOrEqual(geo.vh - 2);
});

// ── nawigacja: CTA hero + paski/linki zajawek ──
test("CTA hero nawigują na kontakt i realizacje", async ({ page }) => {
  await gotoReady(page, PATH);
  await page.locator(".cta-fill").click();
  await expect(page).toHaveURL(new RegExp(`${CONTACT_PATH}$`));
  await gotoReady(page, PATH);
  await page.locator(".hero-cta .cta-line").click();
  await expect(page).toHaveURL(new RegExp(`${WORK_INDEX_PATH}$`));
});

test("każda zajawka linkuje na swoją trasę (wariant bieżącego profilu)", async ({
  page,
  isMobile,
}) => {
  await gotoReady(page, PATH);
  const cel: [string, string][] = [
    [".re", WORK_INDEX_PATH],
    [".km", OFERTA_PATH],
    [".ek", EKIPA_PATH],
    [".td", TRADYCJA_PATH],
    [".kt", CONTACT_PATH],
  ];
  for (const [sec, href] of cel) {
    const link = isMobile
      ? page.locator(`${sec} .zaj-bar`)
      : page.locator(`${sec} .zaj-out, ${sec} .ek-more`).first();
    await expect(link, `link zajawki ${sec}`).toHaveAttribute("href", href);
  }
});

// ── zajawka realizacji: kolekcja CMS (H1) ──
test.describe("zajawka realizacji czyta kolekcję", () => {
  test.skip(BRAK_REALIZACJI, POWOD_BRAKU);

  test("liczba kart = min(kap, wpisy); każda niesie kontrakt detalu i href-fallback", async ({
    page,
    isMobile,
  }) => {
    await gotoReady(page, PATH);
    const cards = isMobile
      ? page.locator(".re-track .re-card:not(.re-morecard)")
      : page.locator(".re-pol");
    await expect(cards).toHaveCount(KART);
    for (const [i, card] of (await cards.all()).entries()) {
      // href = podstrona TEJ realizacji (sesja linków) — bez JS, w nowej
      // karcie albo gdyby detal nie wstał kafel dowozi do jej treści;
      // zwykły klik: JS robi preventDefault i otwiera detal w miejscu
      await expect(card).toHaveAttribute(
        "href",
        workDetailPath(ENTRIES[i].slug),
      );
      await expect(card).toHaveAttribute("data-work-slug", ENTRIES[i].slug);
      await expect(card).toHaveAttribute("aria-haspopup", "dialog");
    }
  });

  test("karta-licznik „JESZCZE N” tylko przy nadwyżce wpisów (mobile)", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "licznik istnieje tylko w karuzeli mobile");
    await gotoReady(page, PATH);
    const more = page.locator("[data-re-more]");
    if (WPISY > HOME_REALIZACJE_MAX) {
      await expect(more).toHaveCount(1);
      await expect(more.locator(".re-count")).toHaveText(
        `JESZCZE ${WPISY - HOME_REALIZACJE_MAX}`,
      );
    } else {
      await expect(more).toHaveCount(0);
    }
  });
});

// ── detal realizacji PROSTO z zajawki (korekta Mateusza; unieważnia
// analiza-realizacje §2 pkt 4 „karty zajawki zostają płaskimi linkami").
// Mechanizm ten sam co na /realizacje/ — tu pilnujemy wyłącznie tego, co
// jest NOWE na stronie głównej: templaty w SSR, otwarcie bez nawigacji,
// kontekst licznika = zajawka, i że na listę dalej prowadzą CTA oraz
// kafel-licznik. Kompletna mechanika detalu: work-index.spec.ts. ──
test.describe("kafel zajawki otwiera detal w miejscu", () => {
  test.skip(BRAK_REALIZACJI, POWOD_BRAKU);

  test("SSR ma template detalu na kartę i ZAMKNIĘTĄ nakładkę", async ({
    page,
  }) => {
    await gotoReady(page, PATH);
    await expect(page.locator("template[data-work-detail]")).toHaveCount(KART);
    await expect(page.locator("#work-detail")).toBeHidden();
  });

  test("nakładka stoi POZA main.home (isolation) — inaczej pasek ją zakrywa", async ({
    page,
  }) => {
    await gotoReady(page, PATH);
    // .home ma isolation: isolate, więc .dt-ov (z-index 100) wewnątrz
    // trafiłby do JEGO kontekstu układania i .hdr (z-index 50, rodzeństwo
    // main) malowałby się NA modalu. Kontrakt strukturalny, nie pixel-diff.
    const outside = await page.evaluate(
      () =>
        !document
          .querySelector("main.home")
          ?.contains(document.getElementById("work-detail")),
    );
    expect(outside).toBe(true);
  });

  test("klik w kafel otwiera detal BEZ nawigacji; licznik liczy zajawkę; Esc zamyka", async ({
    page,
    isMobile,
  }) => {
    await gotoReady(page, PATH);
    const card = (
      isMobile
        ? page.locator(".re-track .re-card:not(.re-morecard)")
        : page.locator(".re-pol")
    ).first();
    await card.scrollIntoViewIfNeeded();
    await settle(page, 300);
    await card.click();

    const detail = page.locator("#work-detail");
    await expect(detail).toHaveClass(/is-open/);
    await settle(page, 600);
    // NIE nawigujemy (preventDefault po udanym otwarciu) — adres w pasku
    // przechodzi na podstronę realizacji przez pushState (sesja linków)
    expect(new URL(page.url()).pathname).toBe(workDetailPath(ENTRIES[0].slug));
    await expect(page.locator("main.home")).toBeAttached();
    await expect(detail.locator(".dt-title")).toHaveText(ENTRIES[0].title);
    // kontekst projnav = kafle zajawki (na /realizacje/ to PEŁNA lista)
    await expect(detail.locator("[data-projcount]")).toHaveText(
      `REALIZACJA 01 / ${String(KART).padStart(2, "0")}`,
    );

    await page.keyboard.press("Escape");
    await expect(detail).toBeHidden();
    // host czyszczony po zamknięciu (zwalnia obrazy/DOM)
    await expect(detail.locator(".dt-title")).toHaveCount(0);
    // zamknięcie cofa wpis historii — wracamy na stronę główną
    await expect.poll(() => new URL(page.url()).pathname).toBe(PATH);
  });

  test("papierowe tło paska PRZEŻYWA otwarcie detalu", async ({
    page,
    isMobile,
  }) => {
    // Ta sama klasa co „tło przeżywa otwarcie menu" (navigation.spec,
    // poprawki po 4.6): overlay.ts blokuje scroll przez
    // `body{position:fixed;top:-scrollY}`, co ZERUJE window.scrollY
    // i odpala `scroll`. Flaga `sheetOpen` Navbara wstaje TYLKO dla menu,
    // więc detal wymagał drugiej bramki — Navbar czyta teraz wprost
    // blokadę z overlay.ts i zamraża CAŁY stan (razem z `lastY`, inaczej
    // powrót z 0 do zapamiętanej pozycji chowałby pasek po zamknięciu).
    await gotoReady(page, PATH);
    const nav = page.locator("[data-nav]");
    const h = await heroH(page);
    await scrollPageTo(page, h + 600);
    await expect(nav).toHaveAttribute("data-solid", "");

    const card = (
      isMobile
        ? page.locator(".re-track .re-card:not(.re-morecard)")
        : page.locator(".re-pol")
    ).first();
    // Realizacje stoją TUŻ POD hero (kolejność wg klienta, 2026-12), więc
    // scrollIntoViewIfNeeded centrował polaroid i cofał stronę NAD próg
    // solid jeszcze przed otwarciem detalu — test nie miałby czego
    // sprawdzać. Pokazujemy kafel, zostając za progiem.
    const top = await card.evaluate(
      (el) => el.getBoundingClientRect().top + window.scrollY,
    );
    await scrollPageTo(page, Math.max(h + 100, top - 120));
    await settle(page, 300);
    await expect(nav).toHaveAttribute("data-solid", "");
    await card.click();
    await expect(page.locator("#work-detail")).toHaveClass(/is-open/);
    await expect(nav).toHaveAttribute("data-solid", "");

    await page.keyboard.press("Escape");
    await expect(page.locator("#work-detail")).toBeHidden();
    await expect(nav).toHaveAttribute("data-solid", "");
  });

  test("kafel-licznik „JESZCZE N” NAWIGUJE na listę (mobile)", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "kafel-licznik istnieje tylko w karuzeli mobile");
    test.skip(WPISY <= HOME_REALIZACJE_MAX, "brak nadwyżki wpisów");
    await gotoReady(page, PATH);
    const more = page.locator("[data-re-more]");
    await more.scrollIntoViewIfNeeded();
    await settle(page, 300);
    await more.click();
    await expect(page).toHaveURL(new RegExp(`${WORK_INDEX_PATH}$`));
  });
});

// ── D-Q2: chowany pasek URL nie rusza layoutu (korekta Mateusza po
// teście na Galaxy S20 FE — Chrome zmienia tam rozmiar webview i sekcje
// liczone z viewportu skakały w rytm paska; home-viewport.ts przypina
// --svh dopiero przy wykrytym drgnięciu, wzorzec delung) ──
test.describe("chowany pasek przeglądarki nie rusza layoutu (D-Q2)", () => {
  test.skip(
    ({ isMobile }) => !isMobile,
    "pasek URL zmienia webview tylko na telefonach",
  );

  const geometria = (page: Page) =>
    page.evaluate(() => ({
      heroH: Math.round(
        document.querySelector("[data-navref]")!.getBoundingClientRect().height,
      ),
      sekcjaTop: Math.round(
        window.scrollY +
          document.querySelector(".sec")!.getBoundingClientRect().top,
      ),
      logoW: Math.round(
        document.querySelector(".hero-logo")!.getBoundingClientRect().width,
      ),
    }));
  const pin = (page: Page) =>
    page.evaluate(
      () =>
        document
          .querySelector<HTMLElement>("main.home")!
          .style.getPropertyValue("--svh") || "",
    );

  test("zmiana samej wysokości nie zmienia geometrii; pin dopiero po drgnięciu", async ({
    page,
  }) => {
    await gotoReady(page, PATH);
    await settle(page, 200);
    // bez drgania viewportu NIC nie jest przypięte (czysty CSS — lekcja
    // delung: wartość z JS nigdy nie jest bit w bit tym, co policzył CSS)
    expect(await pin(page)).toBe("");
    const przed = await geometria(page);

    // dokładnie to, co robi chowający się pasek URL: rośnie SAMA wysokość
    const vp = page.viewportSize()!;
    await page.setViewportSize({ width: vp.width, height: vp.height + 90 });
    await settle(page, 200);
    expect(await pin(page)).not.toBe("");
    expect(await geometria(page)).toEqual(przed);

    // …i z powrotem (pasek wraca)
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await settle(page, 200);
    expect(await geometria(page)).toEqual(przed);
  });

  test("obrót ekranu (zmiana szerokości) zwalnia przypięcie", async ({
    page,
  }) => {
    await gotoReady(page, PATH);
    const vp = page.viewportSize()!;
    await page.setViewportSize({ width: vp.width, height: vp.height + 90 });
    await settle(page, 200);
    expect(await pin(page)).not.toBe("");
    // realnie inny viewport — wracamy do formuły CSS
    await page.setViewportSize({ width: vp.height, height: vp.width });
    await settle(page, 200);
    expect(await pin(page)).toBe("");
  });
});

// ── ryciny hero (mobile): rysują się sekwencyjnie po wejściu — lewa od
// razu, prawa górna +1 s, dolne +2 s (korekta Mateusza; delaye w CSS
// przez [data-ryc-auto], autostart bez IO w home-motion.ts) ──
test("ryciny hero rysują się sekwencyjnie po wejściu (mobile)", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "sekwencja rycin hero istnieje tylko na mobile");
  await gotoReady(page, PATH);
  const stan = await page.evaluate(() =>
    ["hr-m1", "hr-m2", "hr-m3", "hr-m4"].map((cls) => {
      const el = document.querySelector<HTMLElement>(`.${cls}`)!;
      return {
        cls,
        auto: el.dataset.rycAuto ?? null,
        // autostart zaszedł: albo .in (animacja gra/czeka na delay),
        // albo maska już zdjęta po animationend
        odpalona: el.classList.contains("in") || !el.hasAttribute("data-ryc"),
      };
    }),
  );
  // mapowanie etapów: lewa 0 s, prawa górna 1 s, dolne 2 s
  expect(stan).toEqual([
    { cls: "hr-m1", auto: "0", odpalona: true },
    { cls: "hr-m2", auto: "2", odpalona: true },
    { cls: "hr-m3", auto: "2", odpalona: true },
    { cls: "hr-m4", auto: "1", odpalona: true },
  ]);
});

// ── hero mobile: logo wchłania wolną przestrzeń pierwszego ekranu,
// CTA kotwiczy się przy dolnej krawędzi (poprawki wizualne po 4.6 —
// zgłoszenie z iPhone'a 15 Pro; poprzedni model SZACOWAŁ wysokość reszty
// treści wzorem liniowym wykalibrowanym na dwóch telefonach i na
// urządzeniu spoza kalibracji dawał ZARAZEM za małe logo i pustkę pod
// CTA). Mechanizm: .hero-logo to jedyny rosnący element kolumny. ──
test.describe("hero mobile: logo skaluje się wolną przestrzenią", () => {
  test.skip(({ isMobile }) => !isMobile, "model wysokościowy jest mobile-only");

  /** Geometria hero po ZAŁADOWANIU przy zadanej wysokości okna. Wysokość
   *  ustawiamy PRZED nawigacją — zmiana po załadowaniu przypina `--svh`
   *  (D-Q2) i layout celowo przestaje na nią reagować. */
  const heroPrzy = async (page: Page, height: number) => {
    const vp = page.viewportSize()!;
    await page.setViewportSize({ width: vp.width, height });
    await gotoReady(page, PATH);
    return page.evaluate(() => {
      const hero = document
        .querySelector<HTMLElement>("[data-navref]")!
        .getBoundingClientRect();
      const cta = document
        .querySelector<HTMLElement>(".hero-cta")!
        .getBoundingClientRect();
      const logo = document
        .querySelector<HTMLElement>(".hero-logo")!
        .getBoundingClientRect();
      return {
        heroBottom: Math.round(hero.bottom),
        odstepCtaOdDolu: Math.round(hero.bottom - cta.bottom),
        logoW: Math.round(logo.width),
        vh: window.innerHeight,
      };
    });
  };

  test("na niskim ekranie hero mieści się w całości — kurczy się logo", async ({
    page,
  }) => {
    const m = await heroPrzy(page, 680);
    expect(m.heroBottom).toBeLessThanOrEqual(m.vh + 2);
    // logo zeszło poniżej rozmiaru projektowego, ale nie do zera
    expect(m.logoW).toBeLessThan(234);
    expect(m.logoW).toBeGreaterThanOrEqual(78);
  });

  test("CTA kotwiczy się przy dolnej krawędzi pierwszego ekranu", async ({
    page,
  }) => {
    // Sedno zgłoszenia: pod CTA ma być tylko dolny margines hero (44 px),
    // a nie kilkadziesiąt/kilkaset px pustki — to ta pustka odbierała
    // logo miejsce na wzrost.
    for (const h of [680, 800]) {
      const m = await heroPrzy(page, h);
      expect(m.odstepCtaOdDolu, `wysokość okna ${h}`).toBeLessThanOrEqual(48);
      expect(m.odstepCtaOdDolu, `wysokość okna ${h}`).toBeGreaterThanOrEqual(
        40,
      );
    }
  });

  test("wyższy ekran = większe logo (do capa rozmiaru projektowego)", async ({
    page,
  }) => {
    const niski = await heroPrzy(page, 660);
    const wysoki = await heroPrzy(page, 800);
    // 140 px więcej ekranu musi trafić do logo — dokładnie to nie działało
    // przed poprawką (płaski cap 234 px i szacunek zamiast pomiaru)
    expect(wysoki.logoW).toBeGreaterThan(niski.logoW);
  });
});

// ── ryciny hero vs nagłówek PIERWSZEJ zajawki (sesja poprawek;
// zgłoszenie Mateusza z telefonu). `.hr-m2`/`.hr-m3` są kotwiczone do
// DOŁU hero i CELOWO zeń wystają (bottom −92 / −70 px), więc lądowały na
// nagłówku sekcji pod hero. Osadzenie rycin zostaje — odsunięta jest
// treść (padding-top 74 → 106 px). Od 2026-12 pod hero stoją Realizacje
// (kolejność wg klienta), więc zapas i sonda przeszły z `.ek` na `.re`.
// Sonda układu, nie pixel-diff: mierzymy najgorszy przypadek przez CAŁY
// przejazd scrolla (przy widocznym nagłówku), bo ryciny mają parallax
// [data-plxr] ±15 px i pojedynczy pomiar go przegapia.
test("ryciny hero nie nachodzą na nagłówek pierwszej zajawki (mobile)", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "ryciny .hr-m* żyją tylko w układzie mobile");
  await gotoReady(page, PATH);
  const base = await page.evaluate(
    () =>
      document
        .querySelector<HTMLElement>(".re .s-title")!
        .getBoundingClientRect().top + window.scrollY,
  );
  const vh = page.viewportSize()!.height;
  let worst = { m2: Number.POSITIVE_INFINITY, m3: Number.POSITIVE_INFINITY };
  for (let off = vh - 60; off >= 60; off -= 20) {
    await scrollPageTo(page, Math.max(0, Math.round(base - off)));
    const gap = await page.evaluate(() => {
      const box = (sel: string) =>
        document.querySelector<HTMLElement>(sel)!.getBoundingClientRect();
      const k = box(".re .s-title");
      return {
        m2: k.top - box(".hr-m2").bottom,
        m3: k.top - box(".hr-m3").bottom,
      };
    });
    worst = { m2: Math.min(worst.m2, gap.m2), m3: Math.min(worst.m3, gap.m3) };
  }
  expect(worst.m2, "dolna krawędź .hr-m2 nad nagłówkiem").toBeGreaterThan(0);
  expect(worst.m3, "dolna krawędź .hr-m3 nad nagłówkiem").toBeGreaterThan(0);
});

// ── karuzela realizacji: scroll-snap (korekta Mateusza — brak snapa
// w eksporcie to niedoróbka; kontrakt karuzel projektu = sections.md) ──
test.describe("karuzela realizacji przyciąga kafle", () => {
  test.skip(BRAK_REALIZACJI, POWOD_BRAKU);

  test("tor ma snap x mandatory, kafle align:start + stop:always", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "karuzela istnieje tylko w układzie mobile");
    await gotoReady(page, PATH);
    const snap = await page.evaluate(() => {
      const track = document.querySelector<HTMLElement>("[data-re-track]")!;
      const card = track.querySelector<HTMLElement>(".re-card")!;
      return {
        type: getComputedStyle(track).scrollSnapType,
        align: getComputedStyle(card).scrollSnapAlign,
        stop: getComputedStyle(card).scrollSnapStop,
      };
    });
    expect(snap.type).toBe("x mandatory");
    expect(snap.align).toBe("start");
    expect(snap.stop).toBe("always");
  });

  test("po przewinięciu toru kafel dosnapowuje do krawędzi kolumny", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chromium-pixel-5",
      "WebKit nie dosnapowuje scrolla programowego (quirk Safari) — " +
        "zachowanie snapa mierzymy na chromium, kontrakt stylów wyżej " +
        "obejmuje wszystkie profile mobile",
    );
    test.skip(WPISY < 2, "snap do drugiego kafla wymaga ≥ 2 wpisów");
    await gotoReady(page, PATH);
    await page
      .locator("[data-re-track]")
      .evaluate((el) => el.scrollBy({ left: 150, behavior: "smooth" }));
    await settle(page, 700);
    const m = await page.evaluate(() => {
      const track = document.querySelector<HTMLElement>("[data-re-track]")!;
      const card = track
        .querySelectorAll(".re-card")[1]
        .getBoundingClientRect();
      return {
        cardLeft: Math.round(card.left),
        padLeft: Math.round(
          parseFloat(getComputedStyle(track).scrollPaddingLeft),
        ),
      };
    });
    expect(Math.abs(m.cardLeft - m.padLeft)).toBeLessThanOrEqual(1);
  });
});

// ── polaroidy zajawki 02 na NISKIM ekranie desktop (zgłoszenie ze
// szkolenia klienta). Karty stoją procentowo w sekcji o wysokości
// max(svh, 550px), więc przy niskim oknie dolna wystaje poza sekcję —
// wcześniej ucinało ją `overflow: hidden` sekcji. Kontrakt: karta leży
// NAD kolejną sekcją (nie jest przycięta), a na bardzo niskich ekranach
// wszystkie karty zmniejszają się proporcjonalnie, żeby nie weszły na
// nagłówek kolejnej sekcji („Oferta"). Na zwykłych ekranach — bez zmian.
test.describe("polaroidy zajawki 02 na niskim ekranie (desktop)", () => {
  test.skip(BRAK_REALIZACJI, POWOD_BRAKU);
  test.skip(
    ({ isMobile }) => isMobile,
    "polaroidy istnieją tylko na desktopie",
  );

  /** Minimalny odstęp karty od nagłówka kolejnej sekcji (zmierzone ≥ 31 px). */
  const TITLE_GAP_MIN_PX = 16;

  for (const height of [560, 600, 700]) {
    test(`wysokość ${height} px: karta nad kolejną sekcją, nagłówek wolny`, async ({
      page,
      viewport,
    }) => {
      // wysokość PRZED wejściem — sekcja liczy się z przypinanego --svh
      await page.setViewportSize({ width: viewport!.width, height });
      await gotoReady(page, PATH);
      const km = page.locator(".km");
      await scrollPageTo(
        page,
        (await km.evaluate((el) => el.getBoundingClientRect().top + scrollY)) -
          height / 2,
      );
      const geo = await page.evaluate(() => {
        const title = document
          .querySelector(".km .s-title")!
          .getBoundingClientRect();
        const cards = [
          ...document.querySelectorAll<HTMLElement>(".re-pol"),
        ].map((c) => c.getBoundingClientRect());
        const low = cards.reduce((a, b) => (b.bottom > a.bottom ? b : a));
        const card = [...document.querySelectorAll<HTMLElement>(".re-pol")][
          cards.indexOf(low)
        ];
        // punkt przy dolnej krawędzi najniższej karty: jeśli karta wystaje
        // poza sekcję, musi go trafiać KARTA (nie przycięta, nie pod spodem)
        const hit = document.elementFromPoint(
          low.left + low.width / 2,
          low.bottom - 4,
        );
        return {
          gap: title.top - Math.max(...cards.map((c) => c.bottom)),
          onTop: !!hit && card.contains(hit),
        };
      });
      expect(geo.onTop, "najniższa karta przykryta albo przycięta").toBe(true);
      expect(geo.gap).toBeGreaterThanOrEqual(TITLE_GAP_MIN_PX);
    });
  }

  test("zwykła wysokość: szerokość kart z eksportu (limit nie działa)", async ({
    page,
    viewport,
  }) => {
    await gotoReady(page, PATH);
    // offsetWidth = szerokość PRZED obrotem karty (rect obróconej jest szerszy)
    const ow = await page
      .locator(".re-pol")
      .first()
      .evaluate((el) => (el as HTMLElement).offsetWidth);
    const expected = Math.min(362, Math.max(235, viewport!.width * 0.2264));
    expect(Math.abs(ow - expected)).toBeLessThanOrEqual(1);
  });
});

// ── oś etapów w zajawce Oferty (poprawki klienta 2026-12: kroki dawnej
// zajawki „Obsługa budowy" doklejone na koniec Oferty, ostatni wyróżniony,
// BEZ linków — /obsluga-budowy/ żyje bez linków wewnętrznych) ──
test("zajawka Oferty: 6 pozycji z kotwicami do sekcji i oś 4 etapów bez linków", async ({
  page,
  isMobile,
}) => {
  await gotoReady(page, PATH);
  // karta (mobile) i wiersz (desktop) = link do SWOJEJ sekcji podstrony
  // (prośba klienta 2026-12); tytuły i kotwice z src/lib/oferta.ts
  const items = page.locator(isMobile ? ".km-grid > a" : ".km-list > a");
  await expect(items.locator(".km-t")).toHaveText(
    OFERTA_SECTIONS.map((s) => s.title),
  );
  for (const [i, s] of OFERTA_SECTIONS.entries()) {
    await expect(items.nth(i)).toHaveAttribute("href", ofertaSectionHref(s.id));
  }
  const axis = page.locator(isMobile ? ".km-steps" : ".km-axis");
  await axis.scrollIntoViewIfNeeded();
  await expect(axis).toBeVisible();
  await expect(axis.locator("li")).toHaveText([
    "Wykopy i fundamenty",
    "Konstrukcja",
    "Mury, stropy i dach",
    "Tynki i instalacje",
  ]);
  await expect(axis.locator("a")).toHaveCount(0);
  await expect(axis.locator("li").last().locator(".km-dot")).toHaveClass(
    /is-final/,
  );
});

// ── klik w pozycję zajawki Oferty ląduje na JEJ sekcji, tuż pod paskiem
// (mobile: zwijanie akapitów zmienia układ NAD kotwicą — hash-anchor.ts) ──
test("klik w pozycję zajawki Oferty otwiera /oferta/ na tej sekcji", async ({
  page,
  isMobile,
}) => {
  // pierwsza i dwie najgłębsze — pod nimi leżą oba zwijane pudła
  for (const id of ["wycena", "instalacje", "koordynacja"] as const) {
    await gotoReady(page, PATH);
    const link = page.locator(
      `${isMobile ? ".km-grid" : ".km-list"} > a[href="${ofertaSectionHref(id)}"]`,
    );
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${OFERTA_PATH}#${id}$`));
    await page.waitForLoadState("load");
    await page.evaluate(() => document.fonts.ready);
    await settle(page, 300);
    // górna krawędź sekcji = dół paska (scroll-margin-top: --hdr-h)
    const { top, hdrH } = await page.evaluate(
      (id) => ({
        top: document.getElementById(id)!.getBoundingClientRect().top,
        hdrH: parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--hdr-h",
          ),
        ),
      }),
      id,
    );
    expect(Math.abs(top - hdrH), `sekcja #${id}`).toBeLessThanOrEqual(2);
  }
});

// ── tag godzin i notka „stan surowy zamknięty +" wypadły (poprawki
// klienta 2026-12) — strażnik, żeby nie wróciły z kopii markupu ──
test("zajawki bez tagu godzin i notki o stanie surowym", async ({ page }) => {
  await gotoReady(page, PATH);
  await expect(page.locator(".kt-hours")).toHaveCount(0);
  await expect(page.locator(".km-note")).toHaveCount(0);
  await expect(page.getByText("KONTAKT 7 DNI W TYGODNIU")).toHaveCount(0);
});

// ── sloty kontaktu 06 (antyscraping D-CH5) ──
test("telefony i mail zajawki 06 wypełnia JS (sloty, nie SSR)", async ({
  page,
  isMobile,
}) => {
  await gotoReady(page, PATH);
  const scope = isMobile ? ".kt-card" : ".kt-panel";
  await expect(page.locator(`${scope} a[data-tel="maciek"]`)).toHaveAttribute(
    "href",
    "tel:+48696513743",
  );
  await expect(page.locator(`${scope} a[data-tel="lukasz"]`)).toHaveAttribute(
    "href",
    "tel:+48533328356",
  );
  await expect(page.locator(`${scope} a[data-mail]`)).toHaveAttribute(
    "href",
    "mailto:eha@pracownia-eha.pl",
  );
});

// ── reveale za bramką js-motion (mobile — desktop nagłówki są statyczne) ──
test("reveal nagłówka sekcji odpala po dojechaniu scrollem", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "reveale [data-rev] istnieją tylko w układzie mobile");
  await gotoReady(page, PATH);
  // pierwszym [data-rev] główki jest h2 (eyebrowy usunięte na życzenie
  // klienta); sonda na zajawce Tradycji — daleko pod pierwszym ekranem
  const eyebrow = page.locator(".td .s-title");
  // stan startowy uzbrojony (js-motion): niewidoczny przed dojazdem
  await expect(eyebrow).toHaveCSS("opacity", "0");
  await eyebrow.scrollIntoViewIfNeeded();
  await settle(page, 400);
  await expect(eyebrow).toHaveCSS("opacity", "1");
});

// ── dryf tła papieru (PaperBackdrop): tekstura płynie w 0.85 tempa
// treści (eksport: +0.15·scroll na background-position elementu jadącego
// z treścią). Port = transform na elemencie fixed, modulo okres. ──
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

// ── strażnik D-Q1: scroll natywny, bez wygładzacza (wzorzec delung) ──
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
test("próg desktopowy: warianty przełączają się dokładnie na HOME_DESKTOP_MIN_PX", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1920",
    "kontrakt progu — jeden profil desktop (test sam zmienia szerokość)",
  );
  await gotoReady(page, PATH);
  await expectBreakpointFlip(
    page,
    HOME_DESKTOP_MIN_PX,
    { heroRycM: ".hr-m1", heroRycD: ".hr-d1", panelKt: ".kt-panel" },
    { heroRycM: "block", heroRycD: "none", panelKt: "none" },
    { heroRycM: "none", heroRycD: "block", panelKt: "block" },
  );
});
