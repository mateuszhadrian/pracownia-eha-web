// Odsłanianie tekstów [data-rev] (mobile) — ruch liczony KLATKA PO KLATCE
// w JS, a nie przejściem CSS (zgłoszenie Mateusza 2026-12, nagranie
// ekranu z iPhone'a: nagłówek „Oferta" na stronie głównej przechodził
// z niewidocznego w pełny W JEDNEJ klatce, ~60 ms po przekroczeniu linii
// wyzwalacza, bez śladu wjazdu — przy przejściu 0,7–0,8 s i opóźnieniu
// startu. Te same reguły CSS w sekcjach obok grały płynnie, a emulacja
// WebKita tego nie odtwarza). Przejście CSS na iOS liczy swój czas
// z zegara silnika i potrafi uznać się za zakończone, zanim pokaże choć
// jedną klatkę; tu postęp rośnie WYŁĄCZNIE o czas faktycznie
// narysowanych klatek, a jedna klatka może go przesunąć najwyżej
// o MAX_FRAME_MS. Zacięcie telefonu = ruch na chwilę zwalnia, nigdy nie
// przeskakuje do końca. Kontrakt: tests/e2e/motion-perf.spec.ts.
//
// Klasa `.in` zostaje jedynym stanem końcowym (CSS tras): nadajemy ją od
// razu, jak dotąd (testy i revealSweep czekają na nią), a na czas ruchu
// inline'owe opacity/transform przykrywają ją i schodzą po ostatniej
// klatce. Stan startowy (opacity 0 + przesunięcie) daje CSS trasy pod
// `html.js-motion` — sterownik animuje tylko element, który CSS faktycznie
// trzyma w ukryciu (desktop i trasy bez reveali: `.in` od ręki).
// Parametry = dawne przejście CSS (tempo delung, korekta 4.2).

/** Przesunięcie stanu startowego (px) — para z `translateY(22px)` w CSS tras. */
const SHIFT_PX = 22;
const OPACITY_MS = 700;
const MOVE_MS = 800;
/** Kaskada `data-rev-d`: n × 90 ms. */
const STEP_MS = 90;
/** Najdłuższy krok ruchu na jedną klatkę (~30 kl./s). */
export const REVEAL_MAX_FRAME_MS = 1000 / 30;

/** cubic-bezier(x1,y1,x2,y2) jak w CSS (Newton + bisekcja). */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-5) return sy(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 30; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-5) break;
      if (v < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
const easeOpacity = bezier(0.25, 0.1, 0.25, 1); // CSS `ease`
const easeMove = bezier(0.22, 0.61, 0.36, 1);
const DONE_MS = Math.max(OPACITY_MS, MOVE_MS);

interface Run {
  el: HTMLElement;
  /** czas ruchu (ms); ujemny = czeka na swój szczebel kaskady */
  t: number;
  /** pierwsza klatka pokazuje stan startowy, bez postępu */
  fresh: boolean;
}
const runs: Run[] = [];
let raf = 0;
let last = 0;

function paint(r: Run): void {
  const t = Math.max(0, r.t);
  const o = easeOpacity(t / OPACITY_MS);
  const m = easeMove(t / MOVE_MS);
  r.el.style.opacity = o.toFixed(3);
  r.el.style.transform = `translateY(${(SHIFT_PX * (1 - m)).toFixed(2)}px)`;
}

function tick(ts: number): void {
  const dt = last ? Math.min(Math.max(ts - last, 0), REVEAL_MAX_FRAME_MS) : 0;
  last = ts;
  for (let i = runs.length - 1; i >= 0; i--) {
    const r = runs[i];
    if (r.fresh) r.fresh = false;
    else r.t += dt;
    if (r.t >= DONE_MS) {
      r.el.style.removeProperty("opacity");
      r.el.style.removeProperty("transform");
      runs.splice(i, 1);
    } else {
      paint(r);
    }
  }
  if (runs.length) {
    raf = requestAnimationFrame(tick);
  } else {
    raf = 0;
    last = 0;
  }
}

/** Odsłania element [data-rev]. `instant` — bez ruchu (element poza
 *  ekranem, np. NAD nim po skoku do kotwicy). */
export function reveal(el: HTMLElement, instant = false): void {
  if (el.classList.contains("in")) return;
  // Animujemy tylko to, co CSS trasy faktycznie trzyma w ukryciu: desktop,
  // ukryte duplikaty dOnly/mOnly i ścieżka bez ruchu dostają `.in` od ręki.
  const armed =
    !instant &&
    el.getClientRects().length > 0 &&
    getComputedStyle(el).opacity === "0";
  if (!armed) {
    el.classList.add("in");
    return;
  }
  const r: Run = {
    el,
    t: -Number(el.dataset.revD ?? 0) * STEP_MS,
    fresh: true,
  };
  // stan startowy inline PRZED `.in` — żadna klatka nie pokaże `.in` bez niego
  paint(r);
  el.classList.add("in");
  runs.push(r);
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(tick);
  }
}
