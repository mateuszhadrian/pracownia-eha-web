// Ścieżki stron pracownia-eha.pl (PL-only) — jedno źródło prawdy dla
// Navbara, sekcji i plików w src/pages. Osiem tras wg decyzji z
// docs/pracownia-eha-web-entrance-analysis.md §9: mobile 1:1 desktop,
// BEZ redirectów między wariantami mobile/desktop. Jedyne przekierowanie
// w serwisie to stary adres Oferty (public/_redirects) — niżej.
export const HOME_PATH = "/";
export const EKIPA_PATH = "/ekipa-eha/";
// Oferta = dawne „Kompetencje i technologie" (poprawki klienta 2026-12).
// Stary adres zostaje jako 301 w public/_redirects (linki i Google).
export const OFERTA_PATH = "/oferta/";
export const LEGACY_KOMPETENCJE_PATH = "/kompetencje-i-technologie/";
export const TRADYCJA_PATH = "/tradycja-i-ekologia/";
export const WORK_INDEX_PATH = "/realizacje/";
export const OBSLUGA_PATH = "/obsluga-budowy/";
export const CONTACT_PATH = "/kontakt/";
export const POLICY_PATH = "/polityka-prywatnosci/";

// Podstrona realizacji = stały, udostępnialny adres detalu
// (docs/analiza-linki-realizacji.md). `slug` to NAZWA PLIKU wpisu
// (entry.id), nie wartość pola „Slug" z panelu — patrz work-data.ts.
export const workDetailPath = (slug: string) => `${WORK_INDEX_PATH}${slug}/`;
