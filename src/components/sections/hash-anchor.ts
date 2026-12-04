// Dociągnięcie strony do kotwicy z adresu (`/oferta/#ciesielstwo` —
// pozycje zajawki Oferty na stronie głównej, 2026-12). Przeglądarka sama
// przewija do fragmentu, ale robi to ZA WCZEŚNIE: po jej skoku
// `initCollapsibles()` zwija pudła akapitów (mobile — znika kilkaset px
// NAD celem), a webfonty przeliczają łamanie wierszy. Safari nie ma
// scroll anchoring, więc cel odjeżdżał pod pasek albo wyjeżdżał z ekranu.
// Tu powtarzamy skok po zwinięciu, po fontach i po `load` — dopóki
// użytkownik sam nie ruszy strony. Przeładowanie i „wstecz/dalej"
// zostawiamy przeglądarce (przywraca zapamiętaną pozycję). Pozycję pod
// paskiem daje `scroll-margin-top` celu (CSS strony), nie ten moduł.

const USER_INPUT = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/** Wołać PO `initCollapsibles()` (i każdej innej zmianie układu przy
 *  starcie strony). Bez fragmentu w adresie nic nie robi. */
export function settleHashTarget(): void {
  let id: string;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return; // zniekształcony fragment — zostaw przeglądarce
  }
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  const nav = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  if (nav && nav.type !== "navigate") return;

  let done = false;
  const stop = () => {
    done = true;
    for (const t of USER_INPUT) removeEventListener(t, stop, true);
  };
  for (const t of USER_INPUT) {
    addEventListener(t, stop, { capture: true, passive: true });
  }
  // `scrollIntoView` (natywny, natychmiastowy — scroll.md) uwzględnia
  // `scroll-margin-top`, więc cel ląduje tuż pod fixed paskiem.
  const snap = () => {
    if (!done) target.scrollIntoView({ block: "start" });
  };

  snap();
  const loaded =
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((ok) =>
          addEventListener("load", () => ok(), { once: true }),
        );
  void Promise.all([document.fonts.ready.then(snap), loaded.then(snap)]).then(
    () => requestAnimationFrame(() => (snap(), stop())),
  );
}
