// Sekcje podstrony /oferta/ — JEDNO źródło nazw i kotwic dla podstrony
// i zajawki Oferty na stronie głównej (poprawki klienta 2026-12). Klik
// w pozycję zajawki prowadzi na `/oferta/#<id>`, więc tytuł i kotwica
// sekcji nie mogą się rozjechać między dwoma plikami. Kotwic NIE zmieniaj
// bez potrzeby — to adresy, które ktoś mógł skopiować i rozesłać.
import { OFERTA_PATH } from "./routes";

/** Podtytuł Oferty — wspólny dla zajawki `/` i płyty tytułowej /oferta/. */
export const OFERTA_LEAD = "Od fundamentów po dach";

/** Sekcje oferty w kolejności podstrony (i zajawki strony głównej). */
export const OFERTA_SECTIONS = [
  { id: "wycena", title: "Wycena i dobór rozwiązań technicznych" },
  { id: "prace-konstrukcyjne", title: "Prace konstrukcyjne" },
  { id: "ciesielstwo", title: "Tradycyjne ciesielstwo" },
  { id: "prace-murarskie", title: "Prace murarskie" },
  { id: "instalacje", title: "Instalacje hydrauliczne i elektryczne" },
  { id: "koordynacja", title: "Koordynacja prac i etapów realizacji" },
] as const;

export type OfertaSectionId = (typeof OFERTA_SECTIONS)[number]["id"];
export type OfertaSection = (typeof OFERTA_SECTIONS)[number];

/** Sekcja po kotwicy (dla markupu podstrony: `S.wycena.title`). */
export const OFERTA_SECTION = Object.fromEntries(
  OFERTA_SECTIONS.map((s) => [s.id, s]),
) as { [K in OfertaSectionId]: Extract<OfertaSection, { id: K }> };

/** Adres sekcji na podstronie: `/oferta/#<id>`. */
export const ofertaSectionHref = (id: OfertaSectionId) =>
  `${OFERTA_PATH}#${id}`;
