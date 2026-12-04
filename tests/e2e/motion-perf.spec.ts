// Płynność ruchu na telefonie (zgłoszenie Mateusza 2026-12: teksty
// „wjeżdżały kawałek i skakały do ostatniej klatki", a nagłówek „Oferta"
// na stronie głównej pojawiał się na iPhonie w JEDNEJ klatce). Pilnujemy
// dwóch warunków, bez których skoki wracają:
//   (1) odsłanianie [data-rev] prowadzi JS klatka po klatce
//       (src/components/sections/reveal.ts) — zacięcie telefonu ma ruch
//       SPOWOLNIĆ, nigdy przeskoczyć do końca; kaskada data-rev-d też,
//   (2) własna warstwa dla zdjęć z parallaxem (global.css),
// i żeby nikt „na zapas" nie rozdał warstw elementom, którym zmierzenie
// pokazało szkodę (ryciny, czekające teksty). Wydajności emulacja nie
// odda — to są kontrakty zachowania, nie pomiary.
import { expect, test } from "@playwright/test";
import {
  EKIPA_PATH,
  HOME_PATH,
  OBSLUGA_PATH,
  OFERTA_PATH,
  TRADYCJA_PATH,
  WORK_INDEX_PATH,
} from "../../src/lib/routes";
import { REVEAL_MAX_FRAME_MS } from "../../src/components/sections/reveal";
import { gotoReady } from "../helpers/scroll";

/** Trasy ze zdjęciami z parallaxem w STAŁYM markupie ([data-plx]). */
const PHOTO_ROUTES = [
  HOME_PATH,
  EKIPA_PATH,
  OFERTA_PATH,
  TRADYCJA_PATH,
  OBSLUGA_PATH,
];

/** will-change widocznych elementów pasujących do selektora. */
const willChangeOf = (sel: string) =>
  [...document.querySelectorAll<HTMLElement>(sel)]
    .filter((el) => el.getBoundingClientRect().height > 0)
    .map((el) => ({
      what: `${el.tagName.toLowerCase()}.${el.className}`,
      willChange: getComputedStyle(el).willChange,
    }));

for (const path of PHOTO_ROUTES) {
  test(`${path}: zdjęcia z parallaxem mają własną warstwę (mobile)`, async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "parallaxy istnieją tylko <1024");
    await gotoReady(page, path);
    const found = await page.evaluate(willChangeOf, "[data-plx]");
    expect(
      found.length,
      "brak [data-plx] — zmienił się markup?",
    ).toBeGreaterThan(0);
    for (const f of found) expect(f.willChange, f.what).toBe("transform");
  });
}

test("/realizacje/: kadry kafli z parallaxem mają własną warstwę (mobile)", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "parallaxy kafli istnieją tylko <1024");
  await gotoReady(page, WORK_INDEX_PATH);
  const found = await page.evaluate(willChangeOf, "[data-tilepar]");
  test.skip(found.length === 0, "kolekcja realizacji jest pusta — brak kafli");
  for (const f of found) expect(f.willChange, f.what).toBe("transform");
});

// Odwrotny strażnik: zmierzona szkoda (global.css) — małe ryciny na
// warstwie podnosiły rasteryzację, a czekające teksty mnożyły warstwy
// z nakładania.
for (const path of [HOME_PATH, OFERTA_PATH]) {
  test(`${path}: ryciny i teksty [data-rev] NIE dostają warstwy (mobile)`, async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "ruch rycin i reveale istnieją tylko <1024");
    await gotoReady(page, path);
    const found = await page.evaluate(
      willChangeOf,
      "[data-plxr], [data-ryc], [data-rev]",
    );
    expect(found.length).toBeGreaterThan(0);
    expect([...new Set(found.map((f) => f.willChange))]).toEqual(["auto"]);
  });
}

/** Zacięcie wątku głównego w chwili startu odsłaniania (ms) — dłuższe niż
 *  cały ruch (0,8 s + kaskada), czyli dawniej = od razu stan końcowy. */
const STALL_MS = 1000;

// Sonda na zajawce Tradycji strony głównej (daleko pod pierwszym ekranem,
// pełna trójka h2 / lead / akapit = szczeble kaskady 0 / 1 / 2).
const PROBE = [".td .s-title", ".td .s-lead", ".td .s-body"];

test("odsłanianie przechodzi przez stany pośrednie, kaskadą (mobile)", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "reveale [data-rev] istnieją tylko w układzie mobile");
  await gotoReady(page, HOME_PATH);
  const frames = await page.evaluate(async (sels) => {
    const els = sels.map((s) => document.querySelector<HTMLElement>(s)!);
    const r = els[0].getBoundingClientRect();
    window.scrollTo(0, r.top + scrollY - innerHeight / 2);
    const out: number[][] = [];
    for (let i = 0; i < 90; i++) {
      await new Promise((ok) => requestAnimationFrame(ok));
      if (!els[0].classList.contains("in")) continue;
      out.push(els.map((e) => +getComputedStyle(e).opacity));
    }
    return out;
  }, PROBE);
  for (let k = 0; k < PROBE.length; k++) {
    const col = frames.map((f) => f[k]);
    // płynnie: wiele RÓŻNYCH stanów pośrednich i bez cofania się
    const mid = new Set(col.filter((o) => o > 0.02 && o < 0.98));
    expect(mid.size, `${PROBE[k]}: ${col.join(" ")}`).toBeGreaterThan(8);
    for (let i = 1; i < col.length; i++) {
      expect(col[i], PROBE[k]).toBeGreaterThanOrEqual(col[i - 1]);
    }
    expect(col.at(-1), PROBE[k]).toBe(1);
  }
  // kaskada: każdy kolejny szczebel rusza PÓŹNIEJ niż poprzedni
  const firstLit = PROBE.map((_, k) => frames.findIndex((f) => f[k] > 0));
  expect(firstLit[1]).toBeGreaterThan(firstLit[0]);
  expect(firstLit[2]).toBeGreaterThan(firstLit[1]);
});

// Odtworzenie zgłoszonego błędu: telefon zacina się dokładnie wtedy, gdy
// tekst ma ruszyć. Przejście CSS liczyło czas z zegara i po zacięciu
// pokazywało od razu stan końcowy; ruch klatka po klatce ma po zacięciu
// stać tuż przy starcie i dojść do końca płynnie.
test("zacięcie telefonu w chwili startu nie przeskakuje odsłaniania (mobile)", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "reveale [data-rev] istnieją tylko w układzie mobile");
  await gotoReady(page, HOME_PATH);
  const r = await page.evaluate(
    async ({ sel, stall }) => {
      const el = document.querySelector<HTMLElement>(sel)!;
      const started = new Promise<void>((ok) => {
        new MutationObserver((_, mo) => {
          if (!el.classList.contains("in")) return;
          mo.disconnect();
          const t = performance.now();
          while (performance.now() - t < stall) {
            /* zacięcie wątku głównego */
          }
          ok();
        }).observe(el, { attributes: true, attributeFilter: ["class"] });
      });
      const top = el.getBoundingClientRect().top + scrollY;
      window.scrollTo(0, top - innerHeight / 2);
      await started;
      const after: number[] = [];
      for (let i = 0; i < 3; i++) {
        await new Promise((ok) => requestAnimationFrame(ok));
        after.push(+getComputedStyle(el).opacity);
      }
      return after;
    },
    { sel: PROBE[0], stall: STALL_MS },
  );
  // trzy klatki po zacięciu: najwyżej trzy kroki po REVEAL_MAX_FRAME_MS
  // (opacity ease z 0,7 s ⇒ < 0,1), a nie stan końcowy
  expect(Math.max(...r), r.join(" ")).toBeLessThan(0.1);
  expect(REVEAL_MAX_FRAME_MS).toBeLessThanOrEqual(1000 / 30);
  await expect(page.locator(PROBE[0])).toHaveCSS("opacity", "1");
});

test("reveale nie mają przejścia CSS — ruch prowadzi wyłącznie JS (mobile)", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "reveale [data-rev] istnieją tylko w układzie mobile");
  await gotoReady(page, HOME_PATH);
  const durations = await page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll<HTMLElement>("[data-rev]")]
        .filter((el) => el.getBoundingClientRect().height > 0)
        .map((el) => getComputedStyle(el).transitionDuration),
    ),
  ]);
  // przejście CSS i ruch z JS na tych samych właściwościach biłyby się
  // o każdą klatkę
  expect(durations).toEqual(["0s"]);
});

test("desktop nie zakłada warstw ruchu (brak parallaxów i reveali ≥1024)", async ({
  page,
  isMobile,
}) => {
  test.skip(!!isMobile, "tylko układ desktop");
  await gotoReady(page, OFERTA_PATH);
  const wc = await page.evaluate(() => [
    ...new Set(
      [
        ...document.querySelectorAll<HTMLElement>(
          "[data-plx], [data-plxr], [data-tilepar], [data-ryc], [data-rev]",
        ),
      ].map((el) => getComputedStyle(el).willChange),
    ),
  ]);
  expect(wc).toEqual(["auto"]);
});
