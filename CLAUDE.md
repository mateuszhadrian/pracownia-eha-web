# pracownia-eha-web — CLAUDE.md

Strona firmowa klienta **Pracownia EH/A** (remonty domów z historią) —
`pracownia-eha.pl`. Astro 6 **static** (bez SSR), **PL-only** (bez `/en/`).
Hosting: Cloudflare Pages, deploy automatyczny z gałęzi `main` →
**main = produkcja** (od Etapu 1A). Main chroniony rulesetem (required
checks: `quality` + `e2e` + `lighthouse` od Etapu 3) — zmiany idą
przez feature branch → PR → zielone checki → merge; bez pracy wprost
na main.

Projekt budowany wg instrukcji wykonawczej
`docs/pracownia-eha-web-creation-process.md` (Etapy 0–7; decyzje E1–E14:
`docs/pracownia-eha-web-entrance-analysis.md` — NIE otwieraj ich na nowo).
Kod startowy = kopia delung-web (trzeci przebieg „przepisu":
hadrianm → delung → eha; infrastruktura i mechanizm detalu/lightboxa/wideo
zostają, widoki budowane od nowa wg `docs/design/` — patrz
`docs/design/README.md`).

## Zasady twarde

1. **NIGDY nie wykonuj `git commit` ani `git push`** — commituje wyłącznie
   Mateusz. Twoja rola: zostawić zmiany w working tree i ZAPROPONOWAĆ
   treść commita (conventional commits ze scope, po angielsku, np.
   `feat(realizacje): …`, `fix(chrome): …`, `docs(cms): …`). Blokada jest
   też egzekwowana w `.claude/settings.json`.
2. **Nie edytuj `src/content/realizacje/*.json`** — te pliki pisze Sveltia
   CMS (własny formater, commituje przez GitHub API). Zmiany treści robi
   się w panelu `/admin`. Wyjątek wymaga wyraźnej zgody Mateusza.
3. **Nie dotykaj `dist/` i `.astro/`** — generowane.
4. Sekrety (`.env*`, tokeny Cloudflare/GitHub, klucze R2/Resend/Turnstile)
   — nie czytaj, nie loguj.
5. **Nie aktualizuj baseline'ów wizualnych** (`tests/visual/__screenshots__/`)
   bez pokazania diffu i zgody Mateusza (blokada też w settings.json).
   Aktualizacja wyłącznie przez `pnpm test:visual:update` po akceptacji;
   komplet linuksowy → workflow `update-visual-baselines.yml`. Święta
   kolejność: kod → workflow linux → commit darwin na końcu.
6. Schemat CMS zmieniaj zawsze w **TRZECH miejscach naraz**
   (`content.schema.ts` / `public/admin/config.yml` / komponenty work) —
   reguła `.claude/rules/cms-realizacje.md`.

## Mapa projektu (czym eha różni się od szablonu delung)

- **8 tras** + strona 404 (`src/pages/404.astro`, noindex, poza sitemapą) (`src/lib/routes.ts`): `/`, `/ekipa-eha/`,
  `/oferta/` (do 2026-12 `/kompetencje-i-technologie/` — stary adres = 301
  w `public/_redirects`, JEDYNE przekierowanie w serwisie),
  `/tradycja-i-ekologia/`, `/realizacje/`, `/obsluga-budowy/` (bez linków
  wewnętrznych od 2026-12), `/kontakt/`, `/polityka-prywatnosci/`
  - **podstrona KAŻDEJ realizacji** `/realizacje/<nazwa-pliku>/` (stały
    link do udostępniania, od 2026-11-02 — `docs/analiza-linki-realizacji.md`). Mobile 1:1
    desktop — ŻADNYCH redirectów. Breakpoint projektu: **1024 px**;
    drugi próg **700 px** tylko w siatce realizacji (Etap 4.3).
- **BEZ kategorii realizacji** (E5) — płaska lista + paginacja z designu
  (desktop: paginacja, mobile: „pokaż więcej"); aparat kategorii wycięty
  w Etapie 0.
- **Mechanizm detalu realizacji zostaje z szablonu 1:1**
  (`src/scripts/overlay.ts`, `sections/work/**`: `open-detail.ts`,
  `WorkDetailOverlay`, lightbox, wideo) — skin zaadaptowany w Etapie 4.3
  (lightbox `contain` na czerni + klawiatura ←/→ — E7; jedyna zmiana
  mechanizmu = listener strzałek w `open-detail.ts`).
- **Navbar docelowo Z auto-hide** (E11 — nowość względem szablonu) oraz
  dropdown „O nas"; wchodzi w Etapie 4.1. Scroll NATYWNY na dokumencie
  (`.claude/rules/scroll.md`).
- **DWA telefony** (MACIEK/ŁUKASZ) + mail `eha@` — sloty antyscrapingowe
  per-osoba w `src/lib/contact-details.ts` (`a[data-tel="maciek|lukasz"]`,
  `a[data-mail]`); pełnych ciągów NIE MA w statycznym HTML.
- **Tokeny „papier/atrament"** w `src/styles/global.css`; fonty (E10):
  EB Garamond Variable + IBM Plex Sans Variable + IBM Plex Mono statyczne
  (Fontsource, self-host; Google Fonts NIE wchodzi). Tło stron =
  `src/assets/paper-tile.webp`.
- **Eksporty designów** (`docs/design/export/*.html`) = referencja WYGLĄDU
  I ZACHOWANIA, nie implementacji — ich podwójne drzewa markupu w JS,
  scroll w kontenerze `fixed` i mnożniki `--k`/`--w` to artefakty Claude
  Design. Assety eksportów są POZA repo (`.gitignore`).

## Komendy

- `pnpm dev` — dev server (port 4321)
- `pnpm build` / `pnpm preview`
- `pnpm typecheck` — `astro check` (obejmuje też testy)
- `pnpm lint` / `pnpm lint:fix` / `pnpm format` / `pnpm format:check`
- Testy (kontrakt: `.claude/rules/testing.md`): `pnpm test` (wszystko);
  `pnpm test:unit` (Vitest, sekundy); `pnpm test:e2e` (Playwright:
  funkcjonalne+a11y+SEO); `pnpm test:visual` (screenshoty vs baseline;
  wymaga `pnpm build`; webServer sam wstaje na 4399);
  `pnpm test:visual:update` (nowe baseline'y — TYLKO za zgodą Mateusza);
  `pnpm test:smoke:prod` (smoke przeciw produkcji pracownia-eha.pl)
- `node scripts/optimize-images.mjs <src> <out.webp> [szer] [q]` —
  PNG/JPG z eksportów designów → WebP do `src/assets/`
- `node scripts/make-icons.mjs` — komplet ikon marki + og-image z wektora
  `public/favicon.svg` (placeholdery do Etapu 6; nie podmieniaj plików
  ręcznie)
- CI (GitHub Actions) na push/PR — 3 joby: `quality` (format:check →
  lint → typecheck → test:unit → build), `e2e` (test:e2e + test:visual
  na artefakcie dist), `lighthouse` (budżety w lighthouserc\* — do
  Etapu 3 luźne wartości tymczasowe). Po merge'u do main dodatkowo
  `prod-smoke.yml`. Lokalnie husky: pre-commit lint-staged, commit-msg
  commitlint.

## Stan projektu (aktualizuj po każdym etapie!)

- **Etap 0 (bootstrap) — WYKONANY** (2026-08-19): kopia delung-web bez
  `.git`/generatów/baseline'ów/treści; wycięte widoki delung + aparat
  kategorii + opinie + BackButton (mechanizm work ZOSTAŁ w całości);
  parametryzacja na pracownia-eha.pl (adresy, formularz, config.yml
  z placeholderami R2, manifest, ikony-placeholdery z logo EH/A);
  tokeny „papier/atrament" + fonty E10 (variable Garamond/Plex Sans,
  statyczny Plex Mono — decyzja z testu A/B na eksporcie: brak wersji
  variable Plex Mono w Fontsource, a warianty wizualnie nierozróżnialne
  przy mniejszych bajtach variable); logo zwektoryzowane z base64
  eksportów (`src/assets/logo/eha-logo.svg` + wariant „sam znaczek");
  8 tras-szkieletów z działającą nawigacją; assety eksportów
  przemianowane + 4 duble scalone (tabela w `docs/design/README.md`),
  `paper-background.png` 2,2 MB → tileable `paper-tile.webp` 12 KB;
  ekosystem `.claude` przepisany na eha.
  UWAGI dla kolejnych etapów: JSON-LD ma dane eha, ale węzły NIE są
  renderowane (podpięcie + geo = Etap 6); specy sekcji szablonu
  skasowane — wracają z widokami w Etapie 4 (mechanizm work bez
  własnych speców do 4.3; przy porcie zajrzyj do speców work
  w repo delung-web); `TURNSTILE_SITE_KEY` = placeholder `<...>`
  (WYPEŁNIONY prawdziwym site keyem w Etapie 5, 2026-08-26).
- **Etap 1A (repo + Pages) — WYKONANY** (2026-08-22): repo publiczne
  `mateuszhadrian/pracownia-eha-web`, ruleset `main-protection`
  (id 21158063; required check `quality`), Cloudflare Pages
  `pracownia-eha-web.pages.dev` (`pnpm build`/`dist`/NODE_VERSION=22).
- **Etap 1B (The Camels/DNS) — WYKONANY** (2026-08-22): domena
  `pracownia-eha.pl` + `www` Active, poczta `eha@` przetestowana
  (SPF/DKIM/DMARC = PASS), `prod-smoke` zielony.
- **Etap 2 (CMS + media + logowanie) — WYKONANY** (2026-08-23):
  - chmura: R2 `eha-media` (EU) + `media.pracownia-eha.pl` (Image
    Transformations „This zone only", CORS prod + localhost:4321), token
    `eha-media-sveltia` (Object R&W, scope bucket; `account_id` /
    `access_key_id` jawne w `config.yml`, Secret w menedżerze haseł);
    konto GitHub **`pracownia-eha-cms`** (login `eha-cms` był zajęty;
    mail `eha@`, collaborator write, 2FA celowo wyłączone do Etapu 7;
    **User-bypass Always w rulesecie** — `actor_type: "User"`, dodany
    przez `gh api`, jak w delung); Worker `sveltia-cms-auth-eha` →
    `auth.pracownia-eha.pl` (nowsza sveltia-cms-auth: flow postMessage,
    `/auth` odpowiada 200; zmienne `GITHUB_CLIENT_ID`,
    `GITHUB_CLIENT_SECRET`, `ALLOWED_DOMAINS=pracownia-eha.pl,localhost` —
    ⚠️ zmiana zmiennych w dashboardzie tworzy WERSJĘ, którą trzeba
    jeszcze WDROŻYĆ: `wrangler versions deploy <id>@100%`; ponowny
    `wrangler deploy` bez `keep_vars = true` czyści zmienne); OAuth App „Panel
    treści — pracownia-eha.pl".
  - kod: schemat docelowy §6.1 w trzech miejscach (`place`, `paras[]`
    min 1, `specs` min 1 — **od 2026-09-14 opcjonalne**, wpis niżej) +
    testy kontraktu (w tym strażnik „R2 bez placeholderów": lokalnie
    skip z powodem, w CI pada).
  - weryfikacje: logowanie `/admin` kontem `pracownia-eha-cms` OK;
    spike MP4 24 MB przez pole edytora → R2, `206` + `Content-Range`
    (plan A potwierdzony); 6 wpisów testowych wg `DATA` z designu
    (zdjęcia z eksportu; TEN SAM film testowy w 3 wpisach, `0:31` —
    klient podmieni na prawdziwe presetem HandBrake); `.skipIf`
    z kontraktu „≥1 wpis" usunięty; `CHECK_REMOTE_MEDIA=1` zielony.
  - `e2e` na main CELOWO czerwony do Etapu 3 (brak fixture'u visual).
- **Etap 3 (testy/CI na szkielecie) — WYKONANY** (2026-08-23):
  - specy e2e przejrzane (wpisy tylko przez `tests/helpers/realizacje.ts`;
    `media-r2.test.ts` też na helperze i sprawdza URL-e fixture'u);
    allowlista axe PUSTA (0 naruszeń na 8 trasach × 2 profile).
  - fixture wizualny `tests/fixtures/realizacje` (5 wpisów wg `DATA`
    designu, 1 z wideo — `dom-z-bala…czernica`; media = te same pliki R2
    co treść testowa) + kontrakt `tests/unit/visual-fixture.test.ts`;
    helpery `fixtureFiles()`/`readFixture()`/`collectMediaUrls()`.
  - visual: `tests/visual/skeleton.spec.ts` (8 tras × 6 profili, top +
    fullPage, wideo pod maską) + `chrome.spec.ts` (pasek / sheet);
    na szkielecie `usePreviewGuard` — `useVisualFixtureGuard` liczy
    `<template data-work-detail>` i wchodzi z widokiem 4.3. Baseline'y
    darwin (`pnpm test:visual:update`) + linux (workflow).
  - LHCI: budżety z pomiaru CI (run 32652597911) — liczby w
    `.claude/rules/testing.md`; URL-e `/` + `/polityka-prywatnosci/`.
  - ruleset `main-protection`: required `quality`+`e2e`+`lighthouse`
    (`gh api -X PUT … --input`, bypass User 319944435 zachowany).
    UWAGI dla Etapu 4: każdy widok = własny spec visual + usunięcie trasy
    z `skeleton.spec.ts` (i jej baseline'ów) w tym samym PR; po 4.2
    zmierz LCP hero w CI i rozważ zacieśnienie LCP mobile (5000 to zapas
    z delung); 7 plików fontów (280 KB) to dziś 47 % render delay LCP
    mobile — kandydat na audyt subsetów (latin-ext) w Etapie 6.
- **Etap 4.1 (chrome globalny) — WYKONANY** (2026-08-23, kod+testy;
  mini-analiza i decyzje portu: `docs/analiza-chrome.md`):
  - Navbar FIXED nakładkowy wg designów: desktop — dropdown „O nas"
    (klik, chevron, panel na papierze, Esc/klik-poza zamyka) + AUTO-HIDE
    E11 1:1 z eksportów (progi 70/2/60 px, strefa kursora
    `max(96px,12vh)`, przy otwartym dropdownie rozszerzona do panelu
    +48 px, schowanie zamyka dropdown; stałe w `nav-config.ts`, importują
    je testy); stan `data-solid` (papier+cień) od `[data-navref]`-40 px
    (hero 4.2), fallback 8 px; mobile — bez auto-hide (wzorzec 8/8
    eksportów), glow czytelności rAF-lerp (WYCIĘTY w korekcie 4.2 —
    mobile używa odtąd stanu solid jak desktop), burger 2 kreski→X. Skin nav
    delung (fala liter, halo) wycięty. `--hdr-h` w :root global.css
    (92/72 px) + pomiar JS; SkeletonPage odsuwa treść pod fixed pasek.
  - Menu mobilne: sheet przeskórowany na papier (mechanika overlay.ts
    NIETKNIĘTA), akordeon „O nas" (`max-height`, aria-expanded), kaskada
    wjazdów, stopka sheeta z DWOMA telefonami przez sloty; rycina
    `dom-ryc-house1.webp` lazy.
  - Stopka wg designu (`#211D18`/krem): desktop pasmo brandowe
    (znaczek+motto+rycina koparki) + 3 kolumny O NAS/OFERTA/KONTAKT,
    mobile tabela etykieta/wartość (STRONY zamiast OFERTA — tak
    w eksporcie; kolejność wierszy 1:1, OBSZAR zduplikowany dOnly/mOnly);
    „NA GÓRĘ ↑" = `<button data-totop>` (smooth, reduce=skok — WYCIĘTY
    w korekcie 4.2, kredyt hadrianm przeszedł na jego miejsce); decyzje
    Mateusza: kredyt hadrianm zostaje w pasie dolnym, dane = tylko
    NIP/REGON/godziny (adres wyłącznie w JSON-LD — kontrakt
    `jsonld.test.ts` zaktualizowany), sociale finalne. Znaczek logo =
    maska CSS na cache'owanym SVG (NIE inline — 22 KB/szt.).
  - Nowe assety: `koparka-rycina1.webp` (420 px q45, 135 KB),
    `dom-ryc-house1.webp` (24 KB); `nav.ts` przepisany na
    `aboutNavItems`/`mainNavItems` (+`ABOUT_LABEL`); gutter chrome'u
    desktop = `clamp(60px, 9.72vw, 160px)` (--g eksportów; sekcje 4.2+
    pewnie przejmą — dziś tylko w chrome).
  - Testy: navigation.spec — kontrakty auto-hide (w dół chowa / ≥60 px
    w górę pokazuje / u góry zawsze / kursor przywołuje / otwarty
    dropdown blokuje przez rozszerzoną strefę), dropdown, akordeon,
    NA GÓRĘ, sloty stopki, `expectBreakpointFlip(1024)`; chrome.spec —
    +dropdown otwarty (clip 400 px) i sheet z akordeonem; policy.spec
    selektor stopki. Bramki 2026-08-23 zielone: format/lint/typecheck/
    unit(80)/build/e2e(117)/visual `--ignore-snapshots`(60).
  - UWAGA: baseline'y visual (skeleton-_ + chrome-_) CELOWO rozjechane —
    komplety linux+darwin generuje Mateusz w PR (workflow → darwin);
    desktop ładuje 9 plików fontów (doszły italiki Garamonda przez motto
    stopki i mono-600 przez etykiety) — budżet „fonty ≤ 8" da WARN na
    desktopie, progów nie ruszano (audyt fontów = Etap 6).
- **Etap 4.2 (strona główna) — WYKONANY** (2026-08-24, kod+testy;
  mini-analiza i decyzje portu: `docs/analiza-home.md`):
  - `/` wg eksportu: hero z `[data-navref]` (pasek solid od
    `heroH − 40 px`; hero = pierwszy ekran pod paskiem —
    `100svh − --hdr-h`, ŚWIADOMIE svh, nie dvh: dvh szarpie treścią przy
    zwijaniu paska Safari) + 6 zajawek (`sections/home/Home*.astro`,
    wspólna czwórka nagłówkowa `HomeSectionHead`) + stopka 4.1.
  - **Zajawka 02 CZYTA KOLEKCJĘ CMS** (pierwsze 3 wpisy po `order` przez
    `viewProject`, okładki `imgAt`; licznik mobile „JESZCZE N" tylko przy
    N > 0; pusta kolekcja = zajawka bez kart). Kap =
    `HOME_REALIZACJE_MAX` w `home-config.ts` (importują komponent
    i testy).
  - Ruch za bramką `html.js-motion` (inline przed paintem) +
    `home-motion.ts` ładowany dynamicznie przy no-preference: reveale
    `[data-rev]` (IO .3, mobile), rysowanie rycin maską `[data-ryc]`
    (mobile) / `[data-rycsb]` (desktop, IO z rootMargin −40% = linia
    60% viewportu; maska SCHODZI po animationend — lekcja D-Q1),
    `[data-kolek]`, parallaxy `[data-plxr]` ±15 px / `[data-plx]`
    ±9% kadru (zapas top −9%/height 118% w CSS — D-U1) jedną pętlą rAF.
    Bez JS/reduce strona kompletna i statyczna.
  - Assety: ~30 WebP w `src/assets/` — RYCINY SPŁASZCZONE na biel
    (alfa WebP jest bezstratna i ważyła 10×; w markupie multiply,
    a na ciemnym panelu 06 invert+screen); `--g` przeniesiony do
    global.css (`:root` ≥1024), Navbar/Footer przełączone na token.
  - Tło `/` = `HomeBackdrop` (korekta Mateusza): prawdziwy skan
    `paper-background.webp` na bazie `--bg-cream` (`.home` z isolation,
    tekstura z-index −1; kafelek body zostaje pod innymi trasami).
    Mobile cover 1:1 z treścią; desktop repeat-y + DRYF 0.85× tempa
    treści (`PAPER_BG_SPEED`) — element fixed przesuwany transformem
    modulo okres w home-motion.ts (kompozytor, bez przemalowań — D-Q1),
    pod bramką js-motion; kontrakt w e2e.
  - Korekty po testach Mateusza na telefonach (wszystkie z kontraktami
    e2e; szczegóły analiza §2a): karuzela 02 mobile z CSS scroll-snap
    (`x mandatory` + `scroll-snap-stop: always` — kontrakt sections.md);
    hero mobile ZAWSZE mieści się w pierwszym ekranie — logo kurczy się
    budżetem wysokości (podłoga 80 px), desktop bez zmian; reveale
    tekstów w tempie delung (przejścia 0.7/0.8 s, 22 px, IO −10 % —
    eksportowe 0.68 s odbierane jako migotanie); **D-Q2 przeniesione na
    eha** — `home-viewport.ts` (ładowany zawsze) z sondą 100svh mrozi
    `--svh` dopiero, gdy pasek URL rusza webview (Galaxy S20 FE), sekcje
    i parallaxy liczą z var(--svh)/vpH(); `theme-color` → #f5efe3
    (biały pas Androida przy zwijaniu paska URL); **glow mobile z 4.1
    wycięty** — pasek mobilny dostaje ten sam stan `data-solid`
    (papier + twarda krawędź 1 px, fade 0.3 s) co desktop, ten sam próg
    `heroH − 40`/fallback 8 px, wszystkie trasy; stałe `NAV_GLOW_*`
    usunięte, auto-hide dalej desktop-only; **ryciny widoczne na mobile
    wróciły do WebP z alfą** (iPhone SE 2020: `body{position:fixed}`
    sheeta gubi w starym WebKicie mix-blend-mode i spłaszczone na biel
    ryciny świeciły białym kontenerem; alfa degraduje się niewidocznie
    — desktopowe zostają spłaszczone, ⚠️ przy overlayu 4.3 może
    dotknąć desktopu, uwaga w analizie §2a); ryciny hero mobile rysują
    się SEKWENCYJNIE po wejściu (lewa 0 s → prawa górna 1 s → dolne
    2 s; `[data-ryc-auto]` + animation-delay, autostart bez IO).
  - Testy: e2e `home.spec.ts` (SSR bez JS, navref/solid, hero = pierwszy
    ekran, CTA + linki zajawek, zajawka z kolekcji odporna na liczbę
    wpisów, sloty 06, reveal po dojechaniu, strażnik natywnego scrolla,
    `expectBreakpointFlip(1024)`); visual `index.spec.ts`
    (`useHomeVisualFixtureGuard` — NOWY strażnik liczący karty zajawki,
    bo `<template data-work-detail>` wejdzie z 4.3; index-top +
    index-full po przejeździe rewealującym — szybki przelot gubi wpisy
    IO); trasa `/` wycięta ze `skeleton.spec.ts` z baseline'ami.
  - Bramki 2026-08-24: format/lint/typecheck/unit(80)/build/e2e(169)/
    visual `--ignore-snapshots`(66) zielone. LHCI lokalnie (CI = ratchet):
    mobile perf 0.79\*/LCP 4811 ms (element = h1; \*lokalny mnożnik CPU,
    skeleton w CI miał 0.95/2862), total 962 KB, obrazy 470 KB,
    JS 7 KB; desktop perf 0.99/LCP 956 ms, total 1028 KB. Fontów 12
    (doszły italiki + ext) → WARN budżetu „≤ 8" oczekiwany (audyt Etap 6).
  - UWAGI dla 4.3: baseline'y `index-*` generuje Mateusz (workflow →
    darwin); przy widoku `/realizacje/` przełączyć `index.spec.ts`
    z `useHomeVisualFixtureGuard` na wspólny `useVisualFixtureGuard`
    (albo zostawić oba — decyzja przy porcie); karty 02 linkują płasko na
    `/realizacje/` — ewentualne deep-linki do detalu rozstrzygnąć w 4.3;
    po merge'u odczytać LCP mobile `/` z runa CI (kandydat na
    zacieśnienie osobnym commitem).
- **Etap 4.3 (/realizacje/) — WYKONANY** (2026-08-24, kod+testy;
  mini-analiza i decyzje portu: `docs/analiza-realizacje.md`):
  - Widok wg eksportu: nagłówek (kicker/h1/lead; desktop grid 1fr 1fr
    do dołu, rycina house8 — mobile rysowana `[data-ryc]` + parallax
    `[data-plxr]`), siatka kafli 4:3 (gradient, lupa narożnikowa,
    meta MIEJSCE · ROK + tytuł serif; desktop hover: przyciemnienie +
    pill „ZOBACZ REALIZACJĘ"; kafel = `<button>`), CTA `#241E17`
    z `plac-budowy-photo3` + stopka 4.1. **Drugi próg 700 px**
    (`WORK_GRID_TWO_COL_MIN_PX`): siatka 1→2 kolumny. Tło = wzorzec
    strony głównej (korekta Mateusza): `HomeBackdrop` awansował do
    WSPÓLNEGO `src/components/PaperBackdrop.astro` (`/` + `/realizacje/`,
    `.wk` z isolation + `--bg-cream`), dryf desktop w work-motion.ts
    (stała `PAPER_BG_SPEED` z home-config, kontrakt e2e na obu trasach).
  - **Paginacja E5 = czysty progressive enhancement**: SSR renderuje
    WSZYSTKIE kafle i template'y detalu; kontrolki w SSR z `hidden`,
    odsłania JS i tylko przy nadwyżce wpisów (desktop: strony po
    `WORK_PAGE_SIZE=4`, zmiana strony przewija do początku siatki;
    mobile: „Pokaż więcej" po `WORK_MOBILE_STEP=4`, dokłada bez skoku;
    przejście przez próg 1024 resetuje stan). **4 zamiast eksportowych
    6 = świadome odstępstwo (korekta Mateusza)** — przy 6 wpisach
    produkcji kontrolki są widoczne od ręki. Bez JS = pełna lista.
    **Projnav/licznik detalu = kontekst PEŁNEJ listy** (nie strony).
  - **Skin detalu na nietkniętym mechanizmie**: modal
    `min(1260px, max(720px, 100vw−180px)) × 86vh`, 57 % kadr / 43 %
    treść na papierze (paper-tile), licznik kadru lewy dolny róg +
    kwadratowe strzałki 52 px (dashes desktop schowane — design),
    tabela PARAMETRY z kropkowanym wypełniaczem, blok „CHCESZ WIĘCEJ
    INFORMACJI?" (bez `dt-more` delung); sheet 90 % z grabberem, meta+
    tytuł, karuzela 4:3 (`flex 0 0 300px`, gap 10 = stała JS
    `offsetWidth+10`, `scroll-snap-stop: always`), kreski-wskaźniki +
    licznik, stopka CTA `position: sticky` w strumieniu scrolla
    (GOTCHA: bloki treści w dt-body MUSZĄ mieć `flex: none` — flex
    column z overflow:hidden zgniata `.dt-txt` do paddingu). Papier
    w panelu = skan przez `background-attachment: local` na `.dt-body`
    (pod CAŁĄ scrollowaną treścią; eksportowa warstwa absolute kryła
    tylko pierwszy ekran — wada makiety, korekta Mateusza; „opacity"
    tekstury robi półprzezroczysta warstwa kremu); te same warstwy
    statycznie na panelu `.dt` (pas grabbera) i sticky stopce CTA
    (zamiast `#F1ECE0`, bez border-top — separację robi cień). Kamera
    na kadrze wideo desktop = 160 px (korekty Mateusza: 8× → 4×
    mobilnych 40 px, które zostają). Kreski-wskaźniki karuzeli:
    `onTrackScroll` maluje też `.on` (nie tylko licznik — w delung
    kreski były na mobile schowane, więc scroll ich nie dotykał)
    i renderują się TYLKO przy galerii ≤ `WORK_GALLERY_DASHES_MAX`
    (15) — dłuższy rząd by się nie mieścił, zostaje licznik.
    Miniatura wideo NIE renderuje się lokalnie (znany artefakt
    /cdn-cgi/media; prod zweryfikowany GET-em — HEAD zwraca 404,
    nie sugerować się nim).
    Rycina house1 w treści detalu STATYCZNA (świadome uproszczenie)
    i Z ALFĄ (lekcja blendów 4.2 §2a — `body{position:fixed}`).
  - **Lightbox E7**: kadr `object-fit: contain` na czystej czerni
    (`.lb-media` inset:0, bez ramy 330/412; wideo też contain), licznik
    mobile na stałym dolnym pasie; **klawiatura ←/→** w podglądzie
    ORAZ w galerii detalu na desktopie (jedyna zmiana open-detail.ts;
    bez zapętlenia — krańce jak disabled). Esc-hierarchia bez zmian.
    **Wideo E8** 1:1 (preload=none, playsinline, bez controls, badge
    „STUKNIJ/KLIKNIJ, ABY OBEJRZEĆ" z tłem wg designu — uppercase robi
    CSS, asercje e2e wersalikami). **Miniatura filmu JEDNĄ drogą** —
    `<img.dt-poster>` pod `<video>`, BEZ atrybutu `poster` (korekta
    Mateusza po produkcji: silniki malują atrybut ROZCIĄGNIĘTY,
    ignorując object-fit — WebKit — psuł miniaturę w galerii i tło
    grającego filmu w podglądzie; „dwie drogi" delung i tak nie
    działały w Chromium). Kamera w podglądzie mobile = LEWY DOLNY róg
    (w górnym nachodziła na chevron wyjścia); reguły zaktualizowane
    w sections.md i cms-realizacje.md.
  - Ruch za bramką `js-motion`: `work-motion.ts` rozszerzony o
    `[data-ryc]`/`[data-plxr]` (wzorce 4.2); reveale mobile w tempie
    delung; desktop statyczny. Bez nowych assetów (house8/house1/
    plac-budowy-photo3 już w repo). JS widoku: bundle strony 10,1 KB +
    work-motion 2,0 KB (mechanizm work w delung ≈ 20 KB).
  - Testy: e2e `work-index.spec.ts` (SSR bez JS, paginacja/„pokaż
    więcej" odporne na liczbę wpisów — przy 6 wpisach i stronie 4
    biegają warianty pozytywne; detal/projnav po pełnej liście,
    lightbox z klawiaturą
    i kontraktem contain-na-czerni, wideo funkcjonalnie, gesty CDP,
    collectPageIssues, strażnik scrolla, progi 1024 i 700); visual
    `work-index.spec.ts` na `useVisualFixtureGuard` (top, full po
    przejeździe, detal sheet/modal, lightbox, kadr wideo; wideo +
    `.dt-poster` POD MASKĄ); `index.spec.ts` przełączony na wspólny
    strażnik (`useHomeVisualFixtureGuard` usunięty z guards.ts); trasa
    `/realizacje/` wycięta ze `skeleton.spec.ts` z baseline'ami
    `skeleton-realizacje-*` (oba komplety, 24 pliki).
  - UWAGA: baseline'y `work-index-*`/`work-detail-*` NIE istnieją,
    a `chrome-*` ROZJADĄ się zamierzenie (zrzuty chrome'u robione na
    /realizacje/ — treść pod paskiem/za sheetem inna) — komplety
    linux+darwin generuje Mateusz w PR (workflow → darwin).
  - UWAGI dla 4.4: wzorzec bramki js-motion + work-motion gotowy do
    reużycia w widokach treściowych; deep-linki home→detal ŚWIADOMIE
    nie weszły (analiza §2 pkt 4 — ~10 linii, gdyby decyzja się
    zmieniła); obserwować blendy desktopowych rycin innych tras
    przy otwartym detalu na starym WebKit (lista wariantów alfa
    w analiza-home §2a).
- **Etap 4.4 cz. 1 (/ekipa-eha/) — WYKONANY** (2026-08-24, kod+testy;
  mini-analiza i decyzje portu: `docs/analiza-ekipa.md`):
  - Widok wg eksportu: hero z CIEMNYM zdjęciem (`eha-o-nas2`,
    luminosity na #362B20, maska wygasza w papier; mobile 420 px,
    desktop 70vh, h1 przy dole, `[data-navref]`), intro motto+akapit,
    pas `maciek-pod-sufitem`, biogramy Łukasz/Maciek (mobile karta
    portretu + h2 obok, desktop h2 z kreskowanym podkreśleniem + tekst
    2-kolumnowy `column-count`), 3 płyty tytułowe (house-old1 /
    technical-ryc / ekipa-budowlana1 z mgłą), CTA `ekipa-budowlana2`
    - stopka 4.1. Tło = wspólny `PaperBackdrop` (`.eka` isolation +
      `--bg-cream`, dryf desktop `PAPER_BG_SPEED`, kontrakt e2e).
      Jeden markup na oba progi (grid-areas/order); świadome duplikacje
      dOnly/mOnly: akapit „Tam, gdzie inni…" (s2) i rycina
      technical-elements (s3) — wzorzec stopki 4.1.
  - **Navbar dostał wariant `tone="dark"`** (NOWOŚĆ chrome — eksport
    obu drzew: pasek kremowy #F5EFE3 nad ciemnym hero, atrament po
    stanie solid): prop → `data-tone="dark"` na `.hdr`, czysty CSS
    (`:not([data-solid]):not([data-open])` — otwarty sheet wraca do
    atramentu), transition 0.3 s; mechanika progów/auto-hide
    NIETKNIĘTA, pozostałe trasy bez propa = zero zmian (baseline'y
    chrome-\* na /realizacje/ nietknięte).
  - **Zwijane akapity = WSPÓLNY moduł dla 4.4**
    (`sections/CollapsibleText.astro` + `collapsible.ts`): SSR pełny
    tekst + przycisk `hidden` (PE jak paginacja E5; ładowany ZAWSZE,
    działa przy reduce), `initCollapsibles()` zwija (`[data-collapsed]`
    na hoście, `aria-expanded`/`aria-controls`, etykiety „Czytaj
    dalej →"/„Zwiń ↑" przełącza CSS po aria); zwinięcie TYLKO mobile
    (@media w komponencie, para `CONTENT_DESKTOP_MIN_PX`
    z `content-config.ts`), wysokość per instancja przez `--clp-max`
    (ekipa 98/112 px; kompetencje podadzą 132/128). Bez animacji
    wysokości (eksport 1:1); „Zwiń" trzyma przycisk pod palcem
    (scrollBy o deltę — kontrakt e2e ±2 px).
  - **Ruch wspólnym modułem `sections/content-motion.ts`** (wzorzec
    work-motion + desktopowe `[data-rycsb]` i `[data-plx]` z 4.2;
    stałe z home-config): reveale/rysowanie mobile, rysowanie desktop
    (linia 60 %), parallaxy ±15 px / ±9 % kadru, dryf tła; kaskada
    rzędu domków w s2 przez nth-child animation-delay (0/.35/.7 s).
    Część 2 (kompetencje) importuje ten sam moduł.
  - Assety: 6 nowych fotografii WebP 1456 px q42–50 (eha-o-nas2 55 KB
    — LCP eager+fetchpriority, maciek-pod-sufitem, house-old1,
    technical-ryc, ekipa-budowlana1/2) + 2 ryciny Z ALFĄ (lekcja 4.2
    §2a — widoczne na mobile): `technical-elements-ryc` 6 KB
    i `eha-kolek-ryc-m` 560 px 42 KB (desktop zostaje na spłaszczonym
    kolek); portrety/plan/warsztat/domki reużyte z repo. Korekta a11y:
    podpisy portretów rgba .55→.65 (ratchet axe od pustej allowlisty).
    JS widoku: skrypt strony 0,9 KB + content-motion 2,2 KB (raw).
  - Testy: e2e `ekipa.spec.ts` (SSR bez JS z PEŁNYMI akapitami
    i ukrytymi przyciskami, zwijanie mobile z kontraktem braku skoku,
    desktop bez zwijania, navbar tone krem↔atrament z progami
    nav-config, CTA, reveal, dryf tła, strażnik scrolla, breakpoint
    flip); visual `ekipa.spec.ts` na `usePreviewGuard` (widok nie
    czyta kolekcji): ekipa-top / ekipa-full (zwinięte) /
    ekipa-full-open (rozwinięte, TYLKO mobile); trasa wycięta ze
    `skeleton.spec.ts` z baseline'ami `skeleton-ekipa-eha-*`
    (24 pliki). Bramki 2026-08-24: format/lint/typecheck/unit(80)/
    build/e2e(284)/visual `--ignore-snapshots`(90) zielone.
  - UWAGA: baseline'y `ekipa-*` NIE istnieją — komplety linux+darwin
    generuje Mateusz w PR (workflow → darwin).
  - **Lekcja webkit-CI (domknięcie PR-a)**: trzy race'y determinizmu
    zrzutów — (1) `.in` PO wstrzyknięciu freeze.css nie startuje
    animacji rysowania → zero zdarzeń → maska zostawała w stanie
    startowym: `drop()` w content-motion domyka stan od ręki, gdy
    `animation-name: none`; (2) wolny WebKit gubi zdarzenie scroll po
    programowym skoku → parallaxy z transformami ze środka przejazdu;
    (3) IO nie zdąża policzyć przecięć dołu strony w 140 ms pauzy →
    reveale ostatniej sekcji przepadały. (2)+(3) łata WSPÓLNY
    `revealSweep` w tests/helpers/visual.ts (pełne settle na dole +
    wymuszony przemalunek rAF po powrocie) — używają go specy ekipa
    i work-index; `index.spec.ts` ma STARY lokalny sweep (kandydat na
    przełączenie przy okazji — może wyleczyć „graniczny" baseline
    index-full webkit; wymaga decyzji, bo dotyka baseline'ów `/`).
    Do tego `expect.poll` na kolory paska (transition 0.3 s) i budżet
    20 s na fullPage (najcięższe blendy + software raster runnera);
    zrzuty fullPage ekipy mają per-shot `maxDiffPixelRatio: 0.001`,
    a work-index-full 0.0015 (decyzje Mateusza — WebKit dpr=2 sypie
    1-px szumem resamplingu na zdjęciach, a maszyny runnerów różnią
    się glifem 404-obrazka kafla preview; globalny próg 0.0005
    nietknięty). Kolejne dwie lekcje z domknięcia: (4) WebKit robi
    fullPage przez CHWILOWY resize viewportu → pętle parallaxu
    repaintują na resize wyłącznie przy zmianie SZEROKOŚCI
    (content-motion + work-motion; duch D-Q2 — nie szarpie też przy
    pasku URL); (5) pudełko `overflow: hidden` da się przewinąć
    PROGRAMOWO (scrollIntoView/fokus/szukajka) — zwinięty
    CollapsibleText używa `overflow: clip` (hidden jako fallback),
    a pętla dociskająca sweepa scrolluje wyłącznie dokument.
    Workflow baseline'ów uparcie renderuje ekipa-top SE ze schowaną
    ryciną (kontekstowa zagadka) — baseline trzyma bajty ACTUALI CI
    (stabilne między maszynami); po bot-commitach przywracać
    ekipa-top-linux SE i index-full-linux SE, gdy je nadpisze.
  - UWAGI dla 4.4 cz. 2 (kompetencje): konsumować `CollapsibleText`
    (collapsedMax 132/128 px z eksportu; przycisk bywa w osobnym
    kontenerze — stylować z poziomu strony) + `content-motion.ts` +
    `content-config.ts`; wzorzec strony = ekipa-eha.astro (tokeny
    `.eka` → własny prefiks, PaperBackdrop wg eksportu kompetencji —
    rozstrzygnąć w mini-analizie); jeśli hero kompetencji też ciemne →
    `<Navbar tone="dark" />` już gotowy; ciemny blok „świadome
    granice" = nowość (wzorzec HomeKontakt/wk-cta); ocenić na
    telefonie, czy ryciny ekipy nie są za blade (ewent. token
    `--ryc-vis` jak na `/` — analiza §4).
- **Etap 4.4 cz. 2 (/kompetencje-i-technologie/) — WYKONANY**
  (2026-08-25, kod+testy; mini-analiza i decyzje portu:
  `docs/analiza-kompetencje.md`):
  - Widok wg eksportu, prefiks `.kmp`, moduły cz. 1 KONSUMOWANE bez
    zmian mechanik (CollapsibleText/collapsible.ts, content-motion.ts,
    content-config.ts, `Navbar tone="dark"`, PaperBackdrop — dryf
    `PAPER_BG_SPEED`, kontrakt e2e). Hero jasne, ale pasek kremowy —
    czytelność robi górny gradient przyciemniający (mobile 118 px,
    desktop clamp(130,13vw,210)); `[data-navref]` na WRAPPERZE OBRAZU
    hero (430 px mobile / 62vh desktop — płyta tytułowa się nie
    wlicza). **Hero z JEDNYM h1 przez grid-overlap**: mobile obraz
    i tytuł w tej samej komórce (align-self:end), desktop rzędy
    `calc(62vh − overlap) auto` — obraz z jawną wysokością wystaje
    pod papierową płytę tytułową (kicker+lead dOnly; lead mobile =
    mOnly kopia w intro).
  - Sekcje: ciesielstwo / murarstwo / sklepienia (zwijane 132 px),
    ciemny pas TWORZYMY I ODTWARZAMY (desktop) / karty w pudle
    sklepień (mobile), fizyka budowli (bez zwijania, karta TRADYCJA
    I EKOLOGIA → /tradycja-i-ekologia/), instalacje (polaroid mobile,
    para kadrów — mobile flex z kartą 3:4 przez `--iph`, GOTCHA:
    karta 3:4 wymaga JAWNEJ szerokości `calc(--iph·0.75+16px)`,
    inaczej rośnie do max-content jednolinijkowego podpisu),
    świadome granice (zwijane 128 px; mobile JASNA sekcja + kadr
    końcowy czernica, desktop CIEMNY blok — czysty CSS na wspólnym
    markupie, pudło zwijane WSPÓLNE dla obu progów).
  - **Sekcje rzemiosł = świadome duplikacje dOnly/mOnly** (eksport ma
    dla nich realnie różne kompozycje): kicker+h2 wspólne (desktop
    często przez `display: contents` wewnątrz kart/kolumn), akapity/
    kadry/karty zduplikowane — treści powtarzane siedzą w stałych
    frontmattera (`CIES_P`/`MUR_P`/`*_CARDS`/`TWORZYMY`), żeby kopie
    nie mogły się rozjechać. Fizyka/instalacje/granice = jeden markup
    (grid-areas + @media).
  - Korekta a11y (ratchet axe, klasa z cz. 1): podpisy kadrów
    rgba .55 → .65 (eksportowe .55 na `#F3EDE1` = color-contrast
    serious).
  - Assety: 18 nowych WebP (hero 1456 eager+fetchpriority 76 KB;
    kadry `-full` 1456 = duże warianty assetów zajawek `/` — małe
    ZOSTAJĄ nietknięte, baseline'y `/` bez zmian; tła płyt ai 1200
    q40–42 pod mgłą .66/opacity .16; `dom-ryc-house5/7` Z ALFĄ,
    sharp alphaQuality 45); reużyte: ekologia-techno (1300),
    instalacje (polaroid), house2/3/4/6, paper-background. JS widoku:
    skrypt strony 0,4 KB + wspólne chunki collapsible 0,5 KB +
    content-motion 2,2 KB (≈3,2 KB ponad chrome).
  - Testy: e2e `kompetencje.spec.ts` (wzorzec ekipy; SSR bez JS
    z asercjami `:visible` tam, gdzie treść zduplikowana, [data-clp]
    ×4 z wysokościami 132/128, zwijanie bez skoku ±2 px, tone="dark"
    przez expect.poll, DWA CTA — tradycja+kontakt, reveal granic,
    dryf tła, strażnik scrolla, breakpoint flip); visual
    `kompetencje.spec.ts` na `usePreviewGuard` + WSPÓLNYM
    `revealSweep` (kompetencje-top / -full / -full-open mobile;
    fullPage timeout 20 s + per-shot 0.001 — klasa decyzji z cz. 1);
    trasa wycięta ze `skeleton.spec.ts` z baseline'ami
    `skeleton-kompetencje-i-technologie-*` (24 pliki). Bramki
    2026-08-25: format/lint/typecheck/unit(80)/build/e2e(317)/visual
    `--ignore-snapshots`(99) zielone.
  - UWAGA: baseline'y `kompetencje-*` NIE istnieją — komplety
    linux+darwin generuje Mateusz (workflow z kontrolą intruzów →
    darwin na końcu; znani intruzi bot-commitów: ekipa-top SE,
    index-full SE/14, work-index-full SE — przywracać
    `git checkout <sha-przed-botem> -- <plik>`).
  - UWAGI dla 4.5 (tradycja-i-ekologia + obsluga-budowy): wzorzec
    strony = kompetencje/ekipa (prefiks per widok, PaperBackdrop,
    tone navbara wg eksportu); tradycja = jedyna strona z ANIMOWANYM
    diagramEM (wjazd warstw + scaleX strzałek — port na CSS za bramką
    js-motion, wzorzec content-motion do rozszerzenia albo lokalny
    moduł) + efekt `.kolek`; obsługa budowy = najlżejsza (hero +
    3 sekcje + CTA); assety tradycji częściowo już w repo
    (ekologia-techno, eha-kolek-ryc, lisc/szkielet/wnetrze-ryc) +
    eksportowe `hero-tradycja-i-ekologia1`, `tradycja-i-ekologia-
drewno-ai1`, `cegla-rozbiorkowa`; grid-overlap hero z kompetencji
    do reużycia, jeśli eksport ma płytę tytułową na hero.
- **Etap 4.5 cz. 1 (/tradycja-i-ekologia/) — WYKONANY** (2026-08-25,
  kod+testy; mini-analiza i decyzje portu: `docs/analiza-tradycja.md`):
  - Widok wg eksportu, prefiks `.trd`, moduły 4.4 KONSUMOWANE bez zmian
    (CollapsibleText/collapsible.ts ×3 pudła po **132 px** — fz/up/tw,
    content-motion.ts, content-config.ts, `Navbar tone="dark"`,
    PaperBackdrop — dryf `PAPER_BG_SPEED`, kontrakt e2e). Hero BEZ
    płyty tytułowej: h1 wewnątrz hero (`[data-navref]` na całej sekcji;
    430 px mobile / **68vh** desktop), kolor h1 per próg czystym CSS
    (mobile atrament na wygaszonym dole kadru + maska fade, desktop
    krem na dolnym gradiencie + mono-etykieta dOnly).
  - Sekcje: manifest (mobile lead mOnly + JEDEN scalony akapit =
    `MAN_P.join(" ")`; desktop grid .62/1/1 z rysowaną ryciną liścia),
    ciemny pas materiałów (mOnly), fizyka budowli z **ANIMOWANYM
    DIAGRAMEM warstw**, upcycling (2 kadry dom-z-bala z badge'ami/
    podpisami), trwałość z efektem **kolka**, mikroklimat (jeden
    markup: grid akapitów + 3 karty), CTA → /kontakt/ (bez cytatu).
    Fizyka/upcycling/trwałość = świadome duplikacje dOnly/mOnly
    (wzorzec rzemiosł 4.4 cz. 2; treści w stałych frontmattera);
    manifest/mikroklimat/CTA = jeden markup.
  - **DIAGRAM + KOLEK = osobny mały moduł `tradycja-motion.ts`**
    (0,36 KB; content-motion NIETKNIĘTY): port animacji na **CSS
    TRANSITIONS zamiast keyframes** (wszystkie animacje eksportu są
    dwustanowe; freeze.css testów sadza wtedy stany końcowe natychmiast
    po `.in` — bez księgowości animationend/drop(), lekcja webkit-CI
    zaadresowana konstrukcyjnie); kaskada delayami transition-delay
    1:1 z eksportu (warstwy 0/.08/.16/.24/.32 s, strzałka scaleX .42 s,
    groty 1.3 s; kolek 2.2 s do opacity .14); uzbrojenie WYŁĄCZNIE pod
    `html.js-motion` + `@media <1024` (animacja mobile-only jak
    w eksporcie — desktopowa kopia diagramu bez atrybutu, statyczna);
    IO o parametrach revIO (rootMargin −10 %, threshold .01) —
    ŚWIADOME odstępstwo od eksportowego progu 30 %: kolek siedzi
    w zwiniętym pudle przycięty do ~31 % (próg .3 = flake na granicy),
    threshold .01 odpala deterministycznie także elementy przycięte.
    Bez JS / przy reduce diagram i kolek statyczne i kompletne (SSR).
  - **`revealSweep` w tests/helpers/visual.ts rozszerzony ADDYTYWNIE**
    o `[data-diag]:not(.in)` i `[data-kolek]:not(.in)` w selektorze
    maruderów (inne trasy nie mają tych atrybutów — zero wpływu na
    istniejące specy); diagram na zrzutach w stanach końcowych, BEZ
    maski.
  - Assety: 5 nowych WebP (hero 1456 q48 112 KB eager+fetchpriority,
    reużyty też jako tło pasa mikroklimatu; dom-z-bala4 1456 q42
    211 KB; dom-z-bala3 1456 q42 312 KB — portret, lazy; cegla-
    rozbiorkowa 1200 q42 pod mgłą .66; tradycja-i-ekologia-drewno-ai1
    1200 q42 pod opacity .34); reużyte: ekologia-techno (1300 =
    zoptymalizowany ekologia-techno-ai), house-old1 (CTA),
    eha-kolek-ryc-m (alfa), lisc-rycina1 (alfa), dom-ryc-house2/3/5
    (alfa) — ZERO nowych rycin. Korekta a11y (klasa 4.4): podpisy
    kadrów/etykiety krawędzi diagramu/podpis PARA WODNA rgba .5–.55 →
    **.65**. JS widoku: skrypt strony 0,4 KB + collapsible 0,55 KB +
    content-motion 2,3 KB + tradycja-motion 0,36 KB (≈3,6 KB raw ponad
    chrome; diagram+kolek = 0,36 KB).
  - Testy: e2e `tradycja.spec.ts` (wzorzec kompetencji; SSR bez JS
    z asercjami `:visible` przy duplikatach i KOMPLETNYM statycznym
    diagramem, [data-clp] ×3 po 132 px, zwijanie bez skoku ±2 px,
    tone="dark" przez expect.poll, diagram po rozwinięciu+dojechaniu
    do stanów końcowych przez expect.poll — warstwy/scaleX/groty,
    kolek do opacity .14, desktop-diagram statyczny bez uzbrojenia,
    CTA, reveal, dryf tła, strażnik scrolla, breakpoint flip); visual
    `tradycja.spec.ts` na `usePreviewGuard` + wspólnym `revealSweep`
    (tradycja-top / -full / -full-open mobile; fullPage timeout 20 s +
    per-shot 0.001, full-open 0.0025 — patrz niżej); trasa wycięta ze
    `skeleton.spec.ts` z baseline'ami
    `skeleton-tradycja-i-ekologia-*` (24 pliki). Bramki 2026-08-25:
    format/lint/typecheck/unit(80)/build/e2e(359)/visual
    `--ignore-snapshots`(108) zielone.
  - Baseline'y `tradycja-*` KOMPLETNE (2026-08-25): 15 linux
    (workflow) + 15 darwin (top+full × 6 profili, full-open × 3
    mobile); bot-commit nadpisał 3 znanych intruzów (index-full SE/14,
    ekipa-top SE) — przywrócone `git checkout <sha-przed-botem> --
<plik>` i zweryfikowane `cmp` bajt-w-bajt.
  - **Próg `*-full-open` podniesiony do 0.0025** (decyzja Mateusza;
    `FULLOPEN_MAX_DIFF_RATIO` w `kompetencje.spec.ts` i
    `tradycja.spec.ts`; zrzuty `*-full` zostają na 0.001, globalny
    0.0005 nietknięty): na webkit-iphone-14 rozwinięte akapity
    wpuszczają do kadru KOMPLET kadrów `[data-plx]` i pętla parallaxu
    ląduje o jedną klatkę rAF inaczej — zachowanie DWUSTANOWE (czysto
    albo dokładnie 6134 px = 0.00197 na kompetencjach, nigdy pomiędzy;
    tradycja otarła się raz o 2494 px = 0.00107). Diff = rzadki rozsyp
    ~8–10 px/wiersz po krawędziach detalu ZDJĘĆ w 8 pasmach, nie zwarte
    bloki — nie regresja layoutu. Stan zastany z 4.4 cz. 2, nie skutek
    PR-a tradycji (`revealSweep` rozszerzony czysto addytywnie).
  - `index-full` SE dalej BYWA graniczny w pełnym przebiegu, zielony
    w izolacji. **SPROSTOWANIE zastanego zapisu z 4.4 cz. 1**: notka,
    jakoby `index.spec.ts` siedział na STARYM lokalnym sweepie, jest
    NIEPRAWDZIWA — plik jest na wspólnym `revealSweep` od PR-a ekipy
    (`b3afc77`), więc sweepa NIE ma po co ruszać. Realna
    charakterystyka: `index-full.png` to JEDYNY zrzut fullPage
    w projekcie BEZ per-shot `maxDiffPixelRatio`, czyli jedzie na
    globalnym 0.0005, podczas gdy wszystkie pozostałe fullPage mają
    0.001–0.0025. Nadanie mu per-shot 0.001 (klasa decyzji 4.4) dotyka
    baseline'ów `/` i wymaga decyzji Mateusza — otwarty kandydat.
    Uwaga interpretacyjna: „~0.01" z logu Playwrighta to wartość
    ZAOKRĄGLONA (pisze `ratio 0.01` także przy faktycznym 0.00197) —
    nie wnioskować z niej, że progi rzędu 0.0025 nic nie dają.
- **Etap 4.5 cz. 2 (/obsluga-budowy/) — WYKONANY** (2026-08-25,
  kod+testy; mini-analiza i decyzje portu: `docs/analiza-obsluga.md`):
  - Najlżejszy widok serwisu, prefiks `.obs`, ZERO nowych mechanik:
    konsumuje `content-motion.ts`, `content-config.ts`, PaperBackdrop
    (dryf `PAPER_BG_SPEED`, kontrakt e2e), `Navbar tone="dark"`
    i stopkę 4.1. **Jedyny widok treściowy BEZ zwijanych akapitów** —
    skrypt eksportu nie ma funkcji `cv()` (analiza §1c), więc
    CollapsibleText/collapsible.ts NIE wchodzą, a spec visual nie ma
    zrzutu `*-full-open`. `tradycja-motion.ts` (diagram+kolek) świadomie
    nieimportowany.
  - Struktura: hero (mobile 430 px / desktop `flex:1`) + wstęp,
    3 sekcje (JEDEN PUNKT KONTAKTU / PEŁNA KONTROLA Z DYSTANSU /
    PODSUMOWANIE) + CTA → `/kontakt/` + mobilny pas domykający
    `maciek-kroi`. **Desktop: hero + wstęp = DOKŁADNIE jeden ekran**
    (`.obs-top { height: 100vh }`, hero `flex:1`, wstęp `flex:none`
    z akapitem w `column-count: 2`) — odwzorowanie `screenH` eksportu
    przy nakładkowym pasku; `[data-navref]` na `.obs-hero` (wzorzec
    kompetencji — wstęp nie może wliczać się do progu solidu).
  - **Sekcje jednym markupem przez grid-overlap** (zamiast duplikatów
    dOnly/mOnly): kadr i nagłówek dzielą komórkę gridu na mobile (kadr
    dostaje wysokość nagłówka automatycznie — bez zgadywania pikseli),
    a na desktopie kadr przechodzi w `position:absolute` (pas 34 %
    po lewej/prawej albo tło całej sekcji) i wypada z flow. Sekcja
    podsumowania trzyma CTA w swoim markupie: mobile grid `"ph"/"cta"`,
    desktop `"txt cta"`. Kolejność akapitów sekcji 04 (mobile
    akapit→motto→akapit, desktop motto→linia→grid) załatwia `order`
    vs `grid-template-areas` — bez kopii treści. Świadome duplikaty
    ograniczone do: motto (stała `MOTTO`), mono-tag hero, rycina
    wstępu, pas domykający i kreskowane linie desktopu.
  - **GOTCHA gridu (złapana przy porcie)**: absolutne dziecko
    kontenera gridu z JAWNYM `grid-area` ma za blok zawierający swoją
    KOMÓRKĘ, nie padding-box kontenera (CSS Grid §9.2) — kadr sekcji
    podsumowania z odziedziczonym `grid-area: txt` renderował się
    wielkości LEWEJ KOLUMNY zamiast pełnego bleedu; lekarstwo
    `grid-area: auto` w regule desktopowej (sekcji 03/04 nie dotyczy —
    tam kontener przestaje być gridem). Pilnuje tego SONDA UKŁADU
    w e2e, nie pixel-diff.
  - Assety: 2 nowe fotografie (`czas-na-twoj-ruch-naglowek` 1456 q42
    45 KB — tło pod ciężkim welonem; `maciek-kroi` 1000 q42 69 KB —
    pas mOnly, grayscale+luminosity) + `zuraw-rycina1-m` 460 px Z ALFĄ
    (105 KB; rycina widoczna na mobile MUSI mieć alfę — lekcja 4.2 §2a;
    460 px = dpr2 kadru 230 px, przy 560 px ta sama rycina waży 155 KB).
    Reużyte bez zmian: `ekipa-budowlana1` (hero, eager+fetchpriority,
    33 KB), `plac-budowy-photo2`, `plac-budowy-photo3` (świadomie BEZ
    wariantu `-full` — dekoracyjny pas pod sepią, upscale ≤1,15×),
    `koparka-rycina1`, `dom-ryc-house4/1` (alfa), `zuraw-rycina1`
    (dOnly). Korekta a11y NIE była potrzebna (eksport nie ma tu
    tekstów `rgba(...,.5–.55)`), allowlista axe zostaje PUSTA.
  - JS widoku: skrypt strony **0,3 KB** + content-motion 2,2 KB
    ≈ **2,5 KB raw ponad chrome** — najlżejszy widok treściowy
    (tradycja ≈ 3,6 KB). LHCI mierzy `/` i `/polityka-prywatnosci/`,
    więc budżetów ten PR nie rusza (progi NIETKNIĘTE).
  - Testy: e2e `obsluga.spec.ts` (SSR bez JS z asercjami `:visible`
    przy motcie, KONTRAKT braku `[data-clp]`, tone="dark" przez
    expect.poll, sonda „hero+wstęp = jeden ekran", sonda pełnego bleedu
    `.s3-ph`, sonda D-U1 zapasu kadrów `[data-plx]` ≥ `1 + PLX_AMT`,
    CTA, reveal, dryf tła, strażnik scrolla, breakpoint flip na
    `.obs-band`/`.s2-rule`/`.obs-hero-row`); visual `obsluga.spec.ts`
    na `usePreviewGuard` + wspólnym `revealSweep` (obsluga-top /
    obsluga-full; fullPage timeout 20 s + per-shot 0.001); trasa
    wycięta ze `skeleton.spec.ts` z baseline'ami
    `skeleton-obsluga-budowy-*` (24 pliki). **W `ROUTES` zostały DWIE
    trasy** — `/kontakt/` (Etap 5) i `/polityka-prywatnosci/` (4.6);
    plik znika z ostatnią z nich. Bramki 2026-08-25:
    format/lint/typecheck/unit(80)/build/e2e(400)/visual
    `--ignore-snapshots`(114) zielone.
  - UWAGA: baseline'y `obsluga-*` NIE istnieją — komplety linux+darwin
    generuje Mateusz (workflow z kontrolą intruzów → darwin na końcu;
    znani intruzi bot-commitów: `ekipa-top` SE, `index-full` SE/14,
    `work-index-full` SE — przywracać
    `git checkout <sha-przed-botem> -- <plik>`; lokalny
    `test:visual:update` lubi podprogowo przepisać `index-full` SE
    i `kompetencje-full-open` 14).
  - UWAGI dla 4.6 (/polityka-prywatnosci/): treść 9 sekcji z designu
    1:1, sticky spis treści, DATA obowiązywania, sloty antyscrapingowe
    (`contact-details.ts`); wzorzec strony = obsługa/tradycja (własny
    prefiks, PaperBackdrop wg eksportu, tone navbara z `navColor`);
    strona jest statyczna i tekstowa, więc `content-motion` może się
    okazać zbędny — rozstrzygnąć w mini-analizie.
- **Etap 4.6 (/polityka-prywatnosci/) — WYKONANY** (2026-08-25,
  kod+testy; mini-analiza i decyzje portu: `docs/analiza-polityka.md`):
  - Jedyny DOKUMENT PRAWNY serwisu, prefiks `.pp` (NARZUCONY przez
    uśpiony kontrakt Etapu 3), ZERO nowych mechanik: konsumuje
    `content-motion.ts`, `content-config.ts`, `PaperBackdrop` (dryf
    `PAPER_BG_SPEED`, kontrakt e2e) i stopkę 4.1. Bez zwijanych
    akapitów (`grep -c 'cv(' = 0` jak w obsłudze) ⇒ CollapsibleText/
    `collapsible.ts` NIE wchodzą i nie ma zrzutu `*-full-open`.
  - **Navbar DOMYŚLNY** (eksport nie ma `navColor`/`logoCol`) i —
    PIERWSZA taka trasa widokowa — **BEZ `[data-navref]`**: strona nie
    ma hero, więc stan solid wchodzi na fallbacku
    `NAV_SOLID_FALLBACK_PX` (8 px) z 4.1. Kontrakt w e2e.
  - Struktura: nagłówek (mobile `--hdr-h + 4px` = eksportowe 96 px;
    desktop `--hdr-h + clamp(48,4.8vw,78)` — eksport mierzył od DOŁU
    paska w flow, nasz jest fixed), pasmo daty `#3A3428`, dokument
    (wstęp + spis + 9 sekcji), pas „PYTANIA O DANE" `#F1EBDD`.
    **Treść obu drzew eksportu jest identyczna co do znaku** (diff
    tekstu gałęzi `sc-if`) — różni się TYLKO miejsce akapitu wstępnego,
    więc idzie JEDEN markup na `grid-template-areas: "toc lead" "toc
secs"` (mobile: kolumna w kolejności DOM). Jedyna duplikacja
    dOnly/mOnly wynika z PLIKU, nie z treści: rycina gołębia.
  - **Spis treści = czyste kotwice** `<a href="#pp-NN">` +
    `scroll-margin-top: calc(var(--hdr-h) + 18px)` (bez tego nagłówek
    ląduje POD fixed paskiem — kontrakt e2e mierzy pozycję po
    kliknięciu na obu progach). Desktop: `position: sticky` z
    `top: calc(var(--hdr-h) + clamp(28px,2.8vw,44px))` i
    `align-self: start` (rozciągnięty grid-item nie ma po czym jechać).
    Eksportowy `jump()` skakał JS-em — port działa BEZ JS.
    **Świadome odstępstwo: bez `scroll-behavior: smooth`** — `smooth`
    na `html` przechwytuje każde programowe `window.scrollTo` (także
    w `scrollPageTo`/`revealSweep`), a długi płynny przejazd przechodzi
    przez heurystykę auto-hide paska. Przywrócenie = jedna reguła CSS
    - `scroll-behavior: auto !important` w `freeze.css`; baseline'ów
      nie rusza.
  - **Sloty antyscrapingowe z CZYTELNYM fallbackiem SSR** (decyzja
    Mateusza — odstępstwo od chrome'u): kotwice `a[data-tel]`/
    `a[data-mail]` w `.pp` NIE startują `hidden`, tylko z etykietą
    zastępczą („e-mail", „numer Maćka") i `href="/kontakt/"`;
    `fillContactSlots()` podmienia tekst i href. Pełnych ciągów w HTML
    dalej NIE MA (D-CH5 nienaruszony), a bez JS dokument prawny
    pozostaje spójny. Administrator jest w SSR zidentyfikowany nazwą,
    adresem, NIP-em i REGON-em.
  - **Treść 1:1 z designu**, uzupełniona o 4 decyzje Mateusza
    (placeholdery eksportu były świadomie puste): `[DOMENA]` →
    `pracownia-eha.pl`; **OBOWIĄZUJE OD 01.09.2026 / WERSJA 1.0**
    (ta sama data w chipie sekcji 09 — jedna stała);
    `[DOSTAWCA POCZTY E-MAIL]` → **The Camels**, serwery w Polsce
    (EOG), bez transferu poza EOG; retencja **5 lat / 12 miesięcy**.
    Plus jedna dopisana klauzula: karta Resend mówi „potwierdzenie…,
    jeśli podasz adres e-mail" (E9 = telefon LUB e-mail). Weryfikacja
    z kodem: `functions/api/kontakt.ts` nic nie utrwala (KV = licznik
    `quota:YYYY-MM-DD`), IP idzie do Turnstile jako `remoteip`,
    Web Analytics wchodzi w Etapie 6 — data 01.09.2026 tego nie
    wyprzedza.
  - Assety: **2 warianty jednego nowego pliku, ZERO fotografii** —
    `golab-poczt-rycina1-m.webp` (320 px, alfa q42/aq45, 40 KB, mOnly,
    `data-ryc="r"` + `data-plxr`) i `golab-poczt-rycina1.webp` (560 px,
    spłaszczona q45, 22 KB, dOnly, statyczna). Wzorzec `zuraw-rycina1`
    z 4.5 cz. 2; jeden wspólny plik z alfą ważyłby 98 KB.
    Korekta a11y (klasa 4.4/4.5, axe ZŁAPAŁ ją realnie): numery spisu
    `rgba(87,101,74,.9)` na pudle `#F3EDE1` dawały 4,34:1 przy mono
    11 px → pełny `var(--accent)` = 5,35:1 (ten sam token dostały
    numery listy praw); `WERSJA 1.0` `rgba(228,220,200,.6)` → `.72`;
    `SPIS TREŚCI` i `OSTATNIA AKTUALIZACJA` `.55` → `.65`.
    Allowlista axe dalej **PUSTA**.
  - JS widoku: skrypt strony **0,32 KB** + content-motion 2,2 KB
    ≈ **2,5 KB raw ponad chrome** — remis z obsługą o najlżejszy widok.
  - **LHCI: ten widok JEST bramkowany** (jeden z dwóch mierzonych
    URL-i). Pomiar lokalny (mediana z 3, main vs PR na tej samej
    maszynie): mobile perf 0,92 → **0,79** (budżet ≥ 0,80), LCP
    3305 → **4816 ms** (budżet 5000), total 470 → 611 KB, script 8 KB,
    TBT 0, CLS 0; desktop perf **0,99**/LCP 939 ms — wszystko
    z zapasem. **Cała różnica to FONTY, nie treść**: Lighthouse nie
    pobiera ŻADNEJ z rycin (obie `lazy`, pod zgięciem), a doszło
    5 plików (+188 KB): italik Garamonda latin+ext (134 KB — jeden
    cytat w sekcji 02), mono-500 latin+ext, mono-ext-600. Pozostałe
    trasy treściowe ładują te same 12 plików od 4.2; polityka po
    prostu jest MIERZONA. W tym samym przebiegu lokalnym `/` wypada
    GORZEJ (0,74/LCP 6025) i w CI przechodzi ⇒ polityka też powinna.
    **Progów NIE ruszano** — kandydat pozostaje ten sam co od Etapu 3:
    audyt subsetów (same `latin-ext` Garamonda = 199 KB na trzy polskie
    znaki), Etap 6.
  - Testy: `policy.spec.ts` (Etap 3, jeden profil desktop) — **uśpiony
    kontrakt 9 sekcji AKTYWNY** (skip przestał wchodzić), dołożone
    kontrakty treści niezależne od profilu: spis treści opisuje
    dokładnie te sekcje, które są (kotwica → istniejące `id`, etykieta
    = `h2`), pasmo daty wypełnione, **strażnik „zero placeholderów
    `[...]`"**. Nowy `polityka.spec.ts` (6 profili) — SSR bez JS
    (9 sekcji, karty 3+3, prawa 6, spis jako kotwice, sloty z
    fallbackiem), skok ze spisu pod paskiem, sticky + układ gridu
    desktop, brak `[data-navref]`/`[data-clp]`/`[data-plx]`/
    `[data-rycsb]`, sloty po JS, D-CH5 na surowym HTML, CTA, reveal,
    dryf tła, collectPageIssues, strażnik scrolla, breakpoint flip.
    Visual `polityka.spec.ts` na `usePreviewGuard` + wspólnym
    `revealSweep` (polityka-top / -full; fullPage timeout 20 s +
    per-shot 0.001). Trasa wycięta ze `skeleton.spec.ts` z baseline'ami
    `skeleton-polityka-prywatnosci-*` (24 pliki) — **w `ROUTES`
    została JEDNA trasa `/kontakt/`; plik znika w Etapie 5**.
    Bramki 2026-08-25: format/lint/typecheck/unit(80)/build/e2e(470)/
    visual `--ignore-snapshots`(120) zielone.
  - UWAGA: baseline'y `polityka-*` NIE istnieją — komplety
    linux+darwin generuje Mateusz (workflow z kontrolą intruzów →
    darwin na końcu; znani intruzi bot-commitów: `ekipa-top` SE,
    `index-full` SE/14, `work-index-full` SE — przywracać
    `git checkout <sha-przed-botem> -- <plik>`). **Pułapka złapana
    w tej sesji: `pnpm test:visual -- --ignore-snapshots` NIE przekazuje
    flagi**, więc Playwright DOPISAŁ 12 brakujących baseline'ów darwin
    (usunięte; żadne istniejące nie zostało ruszone). Filtrować
    wyłącznie przez `npx playwright test …`.
  - Baseline'y `polityka-*` KOMPLETNE (2026-08-25): 12 linux
    (workflow) + 12 darwin (top + full × 6 profili). Bot ruszył JEDNEGO
    intruza (`webkit-iphone-se/ekipa-top-linux`), a lokalny
    `test:visual:update` przepisał `webkit-iphone-se/index-full-darwin`
    — oba przywrócone z SHA ostatniego commita CZŁOWIEKA i zweryfikowane
    `cmp` bajt-w-bajt.
  - **KOREKTA skali znanego flake'a `index-full` SE**: zapis z 4.5 cz. 2
    („diff ≈ 1827 px = ratio 0.0008, rozsyp 1,2–6,3 px na wiersz")
    opisuje TYLKO jeden z jego przebiegów. W tej sesji ten sam zrzut
    przepisał się z różnicą **104 112 px = ratio 0.0457**, 1404 wiersze,
    do **227 px na wiersz przy szerokości 320** — czyli ZWARTE PASMA,
    które wg przepisu diagnostycznego czyta się jako „realna regresja
    layoutu". Regresji NIE BYŁO: wysokość dokumentu identyczna co do
    piksela (320×7124), a test w IZOLACJI przeszedł względem
    przywróconego baseline'u — czyli renderu `/` nic nie zmieniło
    (PR nie dotyka ani jednego pliku, od którego zależy `/`; jedyny
    wspólny to `ui.ts`, gdzie doszły same klucze `policyPage.*`).
    Mechanizm: transientny stan pętli ruchu (parallaxy `[data-plx]`
    kadrów) w momencie zszywania fullPage pod obciążeniem — pasma
    pokrywają się ze ZDJĘCIAMI, nie z tekstem. **Wniosek operacyjny:
    przy `index-full` SE gęstość pasm NIE rozstrzyga — rozstrzyga
    przebieg w izolacji. Nigdy nie przyjmować przepisanego baseline'u
    „bo ratio duże, więc pewnie realne".**
  - UWAGI dla Etapu 5 (/kontakt/): formularz E9 — 4 pola wszędzie
    (5. pole desktopu eksportu = pomyłka), walidacja alternatywna
    telefon LUB e-mail po OBU stronach, honeypot `readonly`, Turnstile
    leniwie (pierwszy `focusin`), podłoga `font-size: 16px` na mobile,
    `contact-ui.ts` ładowany ZAWSZE (funkcja, nie dekoracja);
    `functions/api/kontakt.ts` jest DZIŚ wersją odziedziczoną z delung
    (zawsze wysyła potwierdzenie na `data.email`) — przepisać pod E9,
    inaczej rozjedzie się z kartą Resend w polityce; sloty
    antyscrapingowe wg wzorca `.pp` (fallback czytelny) albo chrome'u
    (`hidden`) — rozstrzygnąć w mini-analizie kontaktu; po tym PR-ze
    `skeleton.spec.ts` znika razem z baseline'ami `skeleton-kontakt-*`.
- **Poprawki wizualne po 4.6 — WYKONANE** (2026-08-25, zgłoszenie
  Mateusza z telefonów; branch `feat/poprawki-wizualne`). Trzy korekty,
  ZERO nowych mechanik; dwie z nich UNIEWAŻNIAJĄ wcześniejsze
  rozstrzygnięcia opisane wyżej:
  - **Hero mobile: logo mierzone, nie szacowane** (zastępuje zapis
    z 4.2 „logo kurczy się budżetem wysokości"). Stary model liczył
    szerokość logo z formuły `(--svh − --hdr-h − 1208px + 190vw)`, czyli
    SZACOWAŁ wysokość reszty treści modelem liniowym wykalibrowanym na
    390 i 375 px; górny cap `clamp(234px, 33vw, 300px)` przy
    szerokościach telefonów redukował się do PŁASKICH 234 px. Każde
    urządzenie spoza kalibracji dostawało ZARAZEM za małe logo i pustkę
    pod CTA (zgłoszone z iPhone'a 15 Pro; Android był OK). Teraz
    `.hero-in` ma na mobile `justify-content: flex-end` (CTA kotwiczy
    się przy dolnym marginesie 44 px), a `.hero-logo` jest JEDYNYM
    rosnącym elementem kolumny (`flex: 1 1 0` + `aspect-ratio` z SVG,
    `min-height: 80px`, `max-height: min(248px, 63vw)`) — dostaje
    dokładnie tyle, ile przeglądarka naprawdę zmierzy. Cap dobrany
    pomiarem sepii logotypu na zrzutach Mateusza: stan docelowy = znak
    49,4 % szerokości ekranu ⇒ element ≈ 227 px przy 393 px (stan przed
    poprawką: 23,0 % ⇒ ≈ 106 px). Desktop NIETKNIĘTY (wraca
    `justify-content: center` i stała szerokość). D-Q2 zostaje: wysokość
    hero dalej liczy się z przypinanego `--svh`, więc chowany pasek URL
    nie rusza logo (kontrakt e2e przechodzi bez zmian). Stała
    `--logo-wh` usunięta — nie ma już czego mnożyć.
  - **Tło paska przeżywa otwarcie menu.** `overlay.ts` blokuje scroll
    przez `body{position:fixed;top:-scrollY}`, co ZERUJE `window.scrollY`
    i odpala `scroll` — handler przeliczał próg na pozycji 0 i gasił
    `[data-solid]` dokładnie w chwili otwarcia sheeta. Stan zamrożony
    flagą `sheetOpen` w skrypcie Navbara (deklaracja MUSI stać przed
    `onScroll` — pierwsze wywołanie leci przed sekcją menu, TDZ).
    Zamrażamy stan ZASTANY, więc na górze strony otwarcie menu dalej
    NIE zapala tła (oba kierunki w kontrakcie e2e).
  - **`tone="dark"` nie znika przy otwartym sheecie** (zastępuje zapis
    z 4.4 cz. 1 „przy otwartym sheecie ikona X wraca do atramentu"):
    `:not([data-open])` zdjęte z reguł tonu. Uzasadnienie się nie
    broniło — sheet to DOLNA szuflada, pasek zostaje nad ciemnym hero,
    w dodatku POD zasłoną `.sheet-ov` (z-index 100 > 50 paska), więc
    atramentowy znak lądował na ciemnym tle pod ciemną zasłoną. Nad
    papierem pasek ma w tym momencie `[data-solid]`, które i tak wyłącza
    ten wariant.
  - Testy: `home.spec.ts` — stary test „logo się skaluje" rozwinięty
    w describe z TRZEMA kontraktami (hero mieści się na niskim ekranie;
    CTA kotwiczy się 40–48 px nad dolną krawędzią; wyższy ekran = większe
    logo — wysokość ustawiana PRZED nawigacją, bo zmiana po załadowaniu
    przypina `--svh`). `navigation.spec.ts` — trzy nowe kontrakty
    chrome'u (tło przeżywa otwarcie menu / na górze się nie zapala /
    ton kremowy przeżywa otwarcie menu na `/obsluga-budowy/`).
  - **Zasięg baseline'ów (zmierzony, nie oszacowany)**: TYLKO `index-*`
    na profilach mobilnych — `webkit-iphone-14` i `chromium-pixel-5`
    (top + full). Desktop, `chrome-*` i wszystkie pozostałe trasy
    BEZ ZMIAN (fixy 2–3 nie ruszają żadnego istniejącego zrzutu: sheet
    fotografowany jest na `/realizacje/` u góry strony, bez solidu
    i bez ciemnego tonu). `webkit-iphone-se/index-top` też przeszedł
    BEZ ZMIAN — na 320×568 logo stoi na podłodze 80 px po obu stronach
    zmiany, a treść i tak przerasta pierwszy ekran; różnica na
    `webkit-iphone-se/index-full` (1674 px) to ZNANY flake tego zrzutu,
    nie skutek PR-a.
  - **Bot-commit ruszył 7 plików zamiast 4 — trzej intruzi, w tym JEDEN
    NOWY** (przywrócone z SHA ostatniego commita człowieka, `cmp`
    bajt-w-bajt):
    - **`firefox-desktop/kompetencje-full-linux` — NOWY intruz, dopisz
      do listy**: zmienił się sam WYMIAR dokumentu, 1920×**7355 →
      7354** (1 px na 7,4 tys.). Trasa niezwiązana ze zmianą, a 1 px to
      akumulacja zaokrągleń sub-pikselowych Firefoksa.
    - `webkit-iphone-se/ekipa-top-linux` — stary znajomy (5575 px
      w JEDNYM paśmie y 454–555, dokładnie tam, gdzie siedzi rycina).
    - `webkit-iphone-se/index-full-linux` — **flake w wersji „dużej":
      110 405 px = ratio 0,048**, 11 pasm, do 73 px/wiersz. Rozstrzyga
      NIE gęstość pasm, tylko dwa fakty: (1) `index-top` na SE bot
      ZOSTAWIŁ nietknięty, więc statyczny układ hero się nie zmienił;
      (2) wysokość dokumentu identyczna co do piksela (320×7124) —
      realna zmiana hero przesunęłaby całą stronę i zmieniła wysokość.
      Dwa z pasm (y 2978–3087 i 3199–3308) mają POZYCJE identyczne
      z darwinowym przebiegiem tego flake'a z PR-a polityki. To ta sama
      klasa zjawiska co zapisane wyżej 0,0457 — teraz potwierdzona
      także na linuksie.
      ⚠️ **SPROSTOWANIE (ta sama sesja, po przebiegu kontrolnym):**
      `webkit-iphone-se/index-full` NIE był tu czystym intruzem —
      przywrócenie go było BŁĘDEM, cofniętym. Szczegóły w lekcji niżej.
  - **LEKCJA: podłoga logo jako WYSOKOŚĆ vs SZEROKOŚĆ = mierzalny
    sub-piksel** (kosztowała jeden fałszywy alarm „to flake"). Objaw:
    po przywróceniu starego baseline'u `index-full`/SE przebieg
    kontrolny dał 3495 px (ratio 0,0015) i — kluczowe — **był czerwony
    TAKŻE W IZOLACJI**, czyli wypadł z definicji flake'a. Rozstrzygnął
    go **test przesunięcia o 1 px**, szybszy niż analiza pasm: diff
    liczony z przesunięciem `+1` spadał w pasmach do ZERA (1380 → 0,
    1258 → 0), czyli treść jest identyczna, a część strony jedzie o
    piksel niżej. Pomiar DOM na WebKicie 320×568 (`main` vs PR) podał
    przyczynę co do setnych: wysokość logo **79,984 → 80,000 px**
    (+0,016), hero 560,813 → 560,828, sekcja 01 652,813 → 652,828,
    wysokość dokumentu BEZ ZMIAN (7124). Powód: stara podłoga była
    podana jako SZEROKOŚĆ (`80px × proporcja` ⇒ wysokość 79,984), nowa
    jako WYSOKOŚĆ (równe 80). Przy dpr=2 te 16 tysięcznych piksela
    przewracają zaokrąglenie rastra i kilka wierszy tekstu ląduje 1 px
    niżej. Dotyczy WYŁĄCZNIE iPhone'a SE — jedynego profilu, na którym
    logo w ogóle stoi na podłodze.
    **Wnioski operacyjne:** (1) przy podejrzeniu flake'a na fullPage
    rób NAJPIERW test przesunięcia ±1 px — rozstrzyga w sekundy;
    (2) „czerwone w izolacji" wyklucza flake, nawet gdy ratio jest
    mikroskopijne; (3) zmiana wymiaru wiodącego (width ↔ height) przy
    `aspect-ratio` to realna zmiana renderu, nie kosmetyka.
  - **Próg `index-full` = 0.0025** (decyzja Mateusza; wariant B).
    `index-full.png` był JEDYNYM zrzutem fullPage w projekcie BEZ
    per-shot `maxDiffPixelRatio` — jechał na globalnym 0.0005, gdy
    wszystkie pozostałe fullPage mają 0.001–0.0025, i regularnie świecił
    na czerwono na webkit-iphone-se przy różnicach, których żaden inny
    widok by nie zgłosił (trzy sesje diagnostyczne: 4.5 cz. 2, PR
    polityki, poprawki po 4.6). Wartość = ta sama klasa co
    `*-full-open`; realna regresja layoutu na `/` to DZIESIĄTKI tysięcy
    px (0,02–0,05), więc próg jej nie przepuści. Globalny 0.0005
    w `playwright.config.ts` NIETKNIĘTY. Kandydat odkładany od 4.5 cz. 2
    — zamknięty.
- **Etap 5 (/kontakt/ + formularz E9) — WYKONANY** (kod 2026-08-25,
  infrastruktura 2026-08-26/27; mini-analiza i decyzje portu:
  `docs/analiza-kontakt.md`). **Formularz DZIAŁA na produkcji** —
  przetestowany oba warianty E9, klient potwierdził odbiór w skrzynce
  `eha@`. Zasoby i przebieg wdrożenia niżej (Faza A = bez klienta,
  Faza B = z klientem).
  - OSTATNI widok serwisu i jedyny z FUNKCJĄ. Warstwa wizualna =
    zwykły port w klasie 4.4–4.6: prefiks `.kt`, ZERO nowych mechanik
    (konsumuje `content-motion.ts`, `content-config.ts`,
    `PaperBackdrop` z dryfem `PAPER_BG_SPEED`, `Navbar tone="dark"`,
    stopkę 4.1). Bez zwijanych akapitów (`grep -c 'cv(' = 0`) ⇒
    `CollapsibleText`/`collapsible.ts` NIE wchodzą i nie ma zrzutu
    `*-full-open`. **`contact-motion.ts` NIE POWSTAŁ** (komentarz
    w `contact-ui.ts` odziedziczony z delunga był myślący życzeniowo —
    sprostowany): słownictwo eksportu (`rev`/`ryc`/`plxr`/`rycsb`/
    `bgRef`) pokrywa wspólny moduł treściowy.
  - **JEDEN markup na oba progi, bez duplikatów dOnly/mOnly treści.**
    Widok nie ma ani jednego bloku o różnej TREŚCI — różni się tylko
    KOMPOZYCJA (mobile: płaski stos sekcji; desktop: dwie kolumny,
    lewa = jedna sticky karta). Port robi to **`display: contents`**
    na `.kt-card`/`.kt-main` na mobile + `order` w kolejności eksportu
    (telefony → godziny → „napisz wiadomość" → e-mail → formularz →
    dane firmowe → pudło rejestrowe → social); na desktopie kontenery
    wracają do flexa i `order` przestaje działać. To samo zagnieżdżone
    na `.kt-reg` (mobile: bordowane pudło; desktop: `contents`, jego
    dwa panele wchodzą do karty). Warianty per-próg ograniczone do:
    mono-etykiety `E-MAIL` (dOnly), kreskowanej linii nad „napisz
    wiadomość" (mOnly) i par wariantów rycin.
  - **Sticky kolumna z doliczonym paskiem**: eksportowe
    `clamp(104px,8.6cqw,136px)` mierzył od góry kontenera z paskiem
    72 px W FLOW; nasz jest FIXED, więc
    `top: calc(var(--hdr-h) + clamp(32px, calc(8.6vw - 72px), 64px))`
    (przy 1440 = 123,84 px, czyli 1:1 z eksportem) + `align-self:
start` (lekcja spisu treści z polityki). Hero NISKIE
    (`clamp(230px,20vw,320px)` desktop / `--hdr-h + 4px` mobile),
    `[data-navref]` na hero, treść hero kotwiczona do dołu przez
    `grid-template-areas: "kick lead" / "title lead"`.
  - **DWIE pułapki designu potwierdzone liczbowo i NIE portowane**
    (E9): piąte pole desktopu (`04 · ZAKRES PRAC`) — wszystkie inne
    placeholdery występują w pliku 2×, ten 1×, więc to pomyłka; OPIS
    wraca na desktopie do numeru `04`, a w gridzie 2-kolumnowym
    zostaje po nim pusta komórka obok `03` (świadome — forma czyta się
    dobrze, bo `04 · OPIS` i tak idzie na całą szerokość). Druga: RODO
    renderowane jako pusty `<span>` 16×16 z ramką (nie `<input>`) —
    zostaje sama notka z linkiem do polityki. Obie gałęzie eksportu
    miały przy kwadraciku RÓŻNY tekst, co potwierdza niedopracowanie.
  - **Kontrakt pól przepisany pod E9** (`src/lib/contact-form.ts`):
    `name` / **`contact`** / **`place`** / `message` (+ `firma`,
    `elapsed`, `lang`, `cf-turnstile-response`). Pola `email`, `phone`
    i `temat`/`TOPICS` USUNIĘTE (formularz eha nie ma tematu, a
    polityka ich nie deklaruje). Nowe: `PHONE_RE` (po normalizacji
    opcjonalny „+" i 9–15 cyfr), `PLACE_MAX = 120`, **`classifyContact()`**
    — JEDNO źródło prawdy rozbioru pola 02 dla klienta i serwera;
    obsługuje też wpis mieszany („jan@x.pl, 600 000 000" → oba pola,
    `kind: "email"`). Lokalizacja OPCJONALNA (decyzja Mateusza).
    `buildNotifyEmail` niesie telefon / e-mail / lokalizację (brak =
    „—") i temat `[pracownia-eha.pl] {miejscowość}: zapytanie od {imię}`.
  - **`functions/api/kontakt.ts` pod E9**: odczyt `contact`/`place`,
    `reply_to` maila #1 = adres nadawcy ALBO `CONTACT_TO` przy samym
    telefonie (Resend odrzuca pusty Reply-To), **mail #2 wysyłany
    WYŁĄCZNIE gdy `data.email !== ""`**. To nie kosmetyka: karta
    „Resend" w sekcji 04 `/polityka-prywatnosci/` mówi „automatyczne
    potwierdzenie do Ciebie, **jeśli podasz adres e-mail**" — bez tej
    zmiany kod rozjeżdżałby się z opublikowanym dokumentem prawnym.
    KV dalej trzyma WYŁĄCZNIE licznik `quota:YYYY-MM-DD`.
    Warstwy antyspamowe NIETKNIĘTE (honeypot `readonly`, min-czas,
    Turnstile leniwie + `execute` przy submit, WAF, KV quota).
  - `contact-ui.ts`: `[data-f="email"]`/`#kt-email` →
    `[data-f="contact"]`/`#kt-contact`, walidacja przez
    `classifyContact`. Mechanika Turnstile/honeypotu/ekranu `.sent`
    bez zmian. **Komunikaty walidacji siedzą w SSR**
    (`<span class="kt-err">`, pokazuje je CSS przy `.err`) — zero
    tekstów w JS.
  - **Sloty antyscrapingowe: wariant „czytelny fallback"** (decyzja
    Mateusza — odstępstwo od chrome'u ORAZ od `.pp`): kotwice
    `a[data-tel]`/`a[data-mail]` renderują się widoczne, **BEZ `href`**,
    z etykietą zastępczą w `[data-slot]` („numer telefonu" / „adres
    e-mail"); `fillContactSlots()` podmienia tekst i dokłada `href`.
    Link do `/kontakt/` z polityki nie miałby tu sensu, a wariant
    `hidden` zostawiłby stronę kontaktową bez JEDNEJ danej. Stąd
    punktowy `eslint-disable astro/jsx-a11y/anchor-is-valid` (3 kotwice)
    i `<noscript>` tłumaczący, dlaczego numeru nie widać. D-CH5
    zweryfikowany na `dist`: 0 wystąpień numerów i maila.
  - Assety: **JEDEN nowy plik** — `kalamaz-rycina1-m.webp` (300 px,
    alfa q42/aq45, 29 KB; rycina widoczna na mobile MUSI mieć alfę —
    lekcja 4.2 §2a). Reużyte bez zmian: `telefon-rycina1(-m)`,
    `kalamaz-rycina1` (dOnly), `dom-ryc-house4`,
    `golab-poczt-rycina1(-m)` z 4.6, `koparka-rycina1` w stopce.
    **ZERO fotografii** (drugi taki widok po polityce) ⇒ zero
    `[data-plx]`. Rycina telefonu na ciemnym hero: desktop wariant
    spłaszczony z `invert(1) sepia(.3)` + `mix-blend-mode: screen`
    (wzorzec HomeKontakt), mobile wariant z alfą, sam `filter`.
  - GOTCHA złapana przy porcie: **rycina rysowana na OBU progach nie
    może być jednym elementem** z `data-ryc` i `data-rycsb` naraz —
    content-motion obserwuje oba atrybuty niezależnie i progi wejścia
    by się nawzajem wyprzedzały; `dom-ryc-house4` i rycina hero idą
    jako para mOnly/dOnly (wzorzec 4.5 cz. 2). Druga: sekcje BEZ tła
    muszą mieć na mobile `padding-inline` wewnątrz PEŁNEJ szerokości
    (a nie zwężoną skrzynkę) — inaczej `overflow: hidden` przycina
    ryciny na krawędzi kolumny tekstu zamiast na krawędzi ekranu.
  - Korekty a11y (klasa 4.4–4.6, axe ZŁAPAŁ obie realnie): etykiety
    MACIEK/ŁUKASZ w kaflach `rgba(245,239,227,.75)` na `#57654A` =
    3,87:1 przy mono 9,5 px → `.9` (4,78:1); linki do polityki w notce
    RODO i w paśmie dolnym były odróżnialne SAMYM KOLOREM
    (`link-in-text-block`; Tailwind preflight zdejmuje podkreślenie) →
    kreska `border-bottom` wzorem `.pp-link`. Allowlista axe dalej
    **PUSTA**.
  - JS widoku: skrypt strony **3,6 KB raw / 1,9 KB gzip** (zawiera
    CAŁY `contact-ui.ts` — logika ładowana ZAWSZE) + `content-motion`
    2,3 KB raw (import dynamiczny). **Turnstile NIE wchodzi do bundla
    wejściowego**: 0 wystąpień `challenges.cloudflare.com` w
    `dist/kontakt/index.html`, skrypt dociąga się przy pierwszym
    `focusin` (kontrakt w e2e). LHCI mierzy `/` i
    `/polityka-prywatnosci/`, więc budżetów ten PR nie rusza.
  - Testy: unit `contact-form.test.ts` PRZEPISANY pod E9 (warianty
    telefon / e-mail / oba / żadne, granice, honeypot, min-czas,
    higiena maili); nowy e2e `kontakt.spec.ts` (SSR bez JS z 4 polami
    i sensownym `method`/`action`, brak checkboxa RODO, brak
    `[data-clp]`/`[data-plx]`, honeypot `readonly` + `tabindex=-1`,
    D-CH5 na surowym HTML, sloty po JS, walidacja alternatywna na
    **deterministycznym zegarze** (`Date.now` z przesuwanym skewem —
    bez czekania MIN_FILL_MS), stub Turnstile + stub endpointu, ekran
    `.sent`, „wyślij kolejną", błąd `.kt-srv`, leniwy Turnstile,
    sticky kolumna, `tone="dark"` przez `expect.poll`, reveal, dryf
    tła, `collectPageIssues`, strażnik scrolla, breakpoint flip);
    visual `kontakt.spec.ts` na `usePreviewGuard` + wspólnym
    `revealSweep` (kontakt-top / kontakt-full; fullPage timeout 20 s +
    per-shot 0.001). `smoke.spec.ts` dostał asercję `.kt-form` + 4 pól
    i nowy kontrakt pól w sondzie POST.
  - **`tests/visual/skeleton.spec.ts` SKASOWANY** razem z baseline'ami
    `skeleton-kontakt-*` (24 pliki, `git rm`) — była to ostatnia trasa
    szkieletu. Plik znika z repo.
  - **Próg `index-full` podniesiony 0.0025 → 0.006** (decyzja Mateusza;
    stała `FULLPAGE_MAX_DIFF_RATIO` w `tests/visual/index.spec.ts`,
    globalny 0.0005 NIETKNIĘTY). Objaw: `webkit-iphone-se/index-full`
    czerwony w CI na 9923 px = 0.00435. Rozpoznanie przeprowadzone do
    końca, bo trzy zastane heurystyki dawały tu SPRZECZNE odpowiedzi:
    (1) render `/` z buildu gałęzi i z buildu `origin/main` na TEJ SAMEJ
    maszynie jest identyczny CO DO PIKSELA (0 różnic, 640×12272 — build
    main w osobnym `git worktree`), więc PR nie jest przyczyną;
    (2) actual z CI jest **bajt-w-bajt równy** zrzutowi z workflow
    baseline'ów, a dwa niezależne przebiegi nie powtórzyłyby losowego
    stanu — więc to NIE jest flake w rozumieniu „raz tak, raz siak";
    (3) poprzednie CI na main było z tym baseline'em ZIELONE, więc
    baseline nie jest przeterminowany. Rozstrzygnęły OGLĘDZINY pasma:
    tekst stoi piksel w piksel, przesuwa się WYŁĄCZNIE zdjęcie w tle —
    pętla parallaxu `[data-plx]` osiadła na innej klatce przy zszywaniu
    fullPage. Punkt osiadania zależy od obciążenia runnera, a to zmienia
    się przy KAŻDEJ zmianie składu zestawu wizualnego (tu: zniknął
    `skeleton.spec.ts`, doszedł `kontakt.spec.ts` → inny przydział na
    4 workerów). Stąd próg na całą klasę zamiast przyjmowania zrzutu
    bota: zapas do realnej regresji (0,02–0,05) zostaje 3–8×.
    ⚠️ **Uwaga interpretacyjna na przyszłość**: surowy diff tego zrzutu
    to 220 103 px, a Playwright raportuje 9 923 — liczy PERCEPCYJNIE
    (próg koloru), więc „liczba różnych pikseli" z własnego skryptu
    i liczba z logu Playwrighta to DWIE RÓŻNE metryki i nie wolno ich
    porównywać. Lekarstwo strukturalne (zamrożenie transformów
    `[data-plx]` przed zrzutem fullPage w `revealSweep`) unieważniłoby
    baseline'y wszystkich widoków z kadrami — kandydat na Etap 6.
  - **`/` zmienia się w buildzie, ale NIE w renderze** (sprawdzone przy
    powyższej diagnozie i przy fail'u LHCI): odkąd `kontakt.astro` jest
    DRUGIM konsumentem `PaperBackdrop`, Astro przenosi jego CSS
    z inline'owego `<style>` do już linkowanego `BaseLayout.css`.
    Lista skryptów `/` bez zmian, łączne bajty HTML+CSS 96 256 → 96 239
    (−17 B), render identyczny co do piksela. Przy każdym przyszłym
    czerwonym LHCI na `/` zaczynaj od tego porównania — hash
    `BaseLayout.*.css` MOŻE się zmienić bez żadnego wpływu na wynik.
  - Bramki 2026-08-25: format/lint/typecheck/unit(**86**, było 80)/
    build/e2e(**598 passed / 482 skipped**, było 485/457)/visual
    `--ignore-snapshots`(**126 z 156 zaplanowanych**, było 120 ze 150 —
    skeleton miał JEDEN test na trasę, kontakt ma dwa) zielone.
  - UWAGA: baseline'y `kontakt-*` NIE istnieją — komplety linux+darwin
    generuje Mateusz (workflow z kontrolą intruzów → darwin na końcu;
    znani intruzi bot-commitów: `ekipa-top` SE, `index-full` SE/14,
    `work-index-full` SE oraz `kompetencje-full` firefox-desktop —
    przywracać `git checkout <sha-przed-botem> -- <plik>`).
  - **FAZA A infrastruktury — WYKONANA** (2026-08-26; wszystko, co dało
    się zrobić bez klienta): - widget Turnstile **`eha-kontakt`** (Managed, hostname
    `pracownia-eha.pl` + `pracownia-eha-web.pages.dev`, bez
    pre-clearance; `localhost` CELOWO nie dodany — e2e stubuje
    `window.turnstile`); site key w repo
    (`contact-config.ts`, commit „feat(kontakt): real turnstile site
    key"), secret w zmiennych Pages jako `TURNSTILE_SECRET_KEY`
    (Production + Preview, Encrypt). - KV **`eha-kontakt-quota`** (id `0663ed39…`) + binding
    **`KONTAKT_KV`** w Pages (Production + Preview). - WAF strefy `pracownia-eha.pl`: reguła **`kontakt-form-burst`** —
    wyrażenie `(http.request.uri.path eq "/api/kontakt" and
http.request.method eq "POST")`, 3 requesty / 10 s, charakterystyka
    IP (na free jedyna, select wyszarzony), akcja Block 10 s.
    Reguła NIE obejmuje `pages.dev` (to nie jest strefa w koncie) —
    preview chroni sam bezpiecznik KV. - **Weryfikacja na produkcji** (2026-08-26): formularz → POST
    `/api/kontakt` → **502 `{"ok":false,"error":"send"}`** z logiem
    `kontakt: mail #1 nie wyszedł (HTTP 401)` — czyli Turnstile
    i secret DZIAŁAJĄ, wywraca się dopiero brak `RESEND_API_KEY`;
    klucz `quota:RRRR-MM-DD` w KV nalicza się poprawnie; seria POST-ów
    dała 3× 200 → 429 i sama puściła po 10 s (te z 429 NIE dotarły do
    Function — WAF tnie na brzegu). - **LEKCJE**: (1) `wrangler kv key list/get` w v4 czyta DOMYŚLNIE
    LOKALNY magazyn i pokazuje pustkę — do produkcji ZAWSZE
    `--remote`, inaczej wyciągniesz fałszywy wniosek „binding nie
    działa"; (2) `wrangler pages deployment tail` w trybie
    nieinteraktywnym wymaga ID deploymentu (`pages deployment list`),
    samo `--environment production` nie wystarczy; (3) `timeout(1)`
    nie istnieje na darwinie; (4) jednorazowy 502 od Cloudflare
    (HTML z `retry-after: 60`, „Host: Error") to NIE nasz kod —
    transient brzegu; nasz 502 jest zawsze JSON-em. Rozstrzyga
    `content-type` odpowiedzi. - Sonda diagnostyczna bez skutków ubocznych: POST z `elapsed=0`
    idzie ścieżką bot-trapa (200, przed Turnstile/KV/Resendem) —
    bezpieczne do testowania WAF-a; POST z pustym
    `cf-turnstile-response` i `elapsed>4000` daje 403 i dowodzi, że
    Function w ogóle wstaje.
  - **FAZA B infrastruktury — WYKONANA** (2026-08-26/27, z klientem
    na linii; klient potrzebny był w DWÓCH momentach po ~3 min:
    kliknięcie linku weryfikacyjnego i potwierdzenie skrzynki): - **Konto Resend** na `eha@pracownia-eha.pl` — osobne, zwykłe konto
    na hasło (NIE przez GitHub/Google, bo idzie do klienta w Etapie 7),
    **MFA/TOTP włączone** (Resend trzyma to w `Profile` → „Enable MFA",
    NIE w ustawieniach zespołu); hasło, Setup Key i recovery codes
    w menedżerze haseł Mateusza do rozliczenia w Etapie 7.
    ⚠️ **SPROSTOWANIE premisy z instrukcji wykonawczej**: plan free
    daje dziś **3 domeny na konto**, nie jedną (`Domains 0/3`,
    transakcyjne 100/dobę i 3000/mies.). Osobne konto zostaje mimo to —
    uzasadnia je WŁASNOŚĆ (Etap 7), nie limit. - **Domena `send.pracownia-eha.pl`**, region **EU (`eu-west-1`,
    Irlandia)** — region jest NIEODWRACALNY (zmiana = skasować i dodać
    od nowa). Apeks świadomie NIE dodany: `pracownia-eha.pl` obsługuje
    skrzynkę klienta w The Camels.
    **Custom Return-Path zostawiony na domyślnym `send`**, przez co
    wpisy MX/SPF siedzą na `send.send.pracownia-eha.pl` (podwójny
    człon — to POPRAWNE, nie literówka).
    **Tracking Subdomain CELOWO PUSTY**: śledzenie otwarć/kliknięć
    przepisywałoby linki i profilowało odbiorcę, czego opublikowana
    polityka prywatności NIE deklaruje (rozjazd kodu z dokumentem
    prawnym), a do tego psuje dostarczalność. - **Wpisy DNS** (Cloudflare, strefa `pracownia-eha.pl`; MX i TXT nie
    mają w ogóle przełącznika proxy — „DNS only" dotyczyłoby CNAME,
    o który Resend nie poprosił):
    `TXT resend._domainkey.send` = klucz DKIM (218 znaków),
    `MX send.send` = `feedback-smtp.eu-west-1.amazonses.com` prio 10,
    `TXT send.send` = `v=spf1 include:amazonses.com ~all`.
    ⚠️ **Pułapka nazwy DKIM**: w strefie `pracownia-eha.pl` wpisuje się
    `resend._domainkey.send`, a NIE `resend._domainkey` — to drugie
    utworzyłoby wpis na apeksie i weryfikacja by nie przeszła. - **Preflight i kontrola po zmianie** (`dig`, przed i po): apeks
    NIENARUSZONY — `MX 10 mail.pracownia-eha.pl`,
    `TXT v=spf1 a mx ip4:5.252.231.188 ~all`, `_dmarc` = `v=DMARC1;
p=none`. DMARC bez `sp=` i bez ostrego dopasowania ⇒ maile
    z subdomeny nie są odrzucane. DKIM porównany bajt-w-bajt
    z wartością z panelu Resenda. - **Klucz API** `eha-pages-kontakt` — uprawnienie **Sending access**
    (nie Full access), zawężony do `send.pracownia-eha.pl`; pokazuje
    się RAZ. Wartość → zmienna Pages **`RESEND_API_KEY`**
    (Production + Preview, Encrypt). - **Retry deployment** (`66c51568`, commit `a4caa08`) — zmienne Pages
    działają WYŁĄCZNIE od nowego builda. Objaw pominięcia: dalej
    `502 send` przy poprawnym kluczu. - **Testy realnej wysyłki** (oba warianty E9, log Function czysty —
    ZERO linii `console.error`):
    sam telefon → `200 {"ok":true}`, JEDEN mail na `eha@`,
    `replyTo: eha@` (brak adresu nadawcy), `E-mail: —` w treści,
    temat `[pracownia-eha.pl] Jelenia Góra: zapytanie od …`;
    e-mail → `200`, DWA maile, `replyTo` = adres nadawcy,
    `Lokalizacja inwestycji: —` i temat BEZ członu miejscowości.
    Licznik `quota:2026-08-26` naliczał każdą próbę (2 → 3 → 4). - **Potwierdzenie klienta**: wiadomości dotarły do skrzynki `eha@`,
    poza spamem. - **LEKCJA**: podgląd żądania w logach Resenda **zjada złamania
    linii** w polach `text` i `html` (widać to po tym, że OBA je tracą,
    choć kod skleja je `\n`) — nie diagnozować z tego „zlepionego
    maila"; prawdziwy układ widać dopiero w skrzynce odbiorcy.
  - UWAGI dla Etapu 6: JSON-LD `HomeAndConstructionBusiness` na
    `/kontakt/` (węzeł JEST w `jsonld.ts`, ale NIE jest renderowany) +
    geo i `@graph` na `/`; **Cloudflare Web Analytics — polityka JUŻ go
    deklaruje, więc TRZEBA go włączyć**; brand polish (favicon +
    `make-icons.mjs`); Search Console + sitemap; UptimeRobot; audyt
    subsetów fontów (kandydat wiszący od Etapu 3); ewentualne
    zacieśnienie LCP osobnym commitem.
  - UWAGI dla Etapu 7: 2FA konta CMS `pracownia-eha-cms` (celowo
    wyłączone do tej pory) na telefonie klienta; **przekazanie konta
    Resend** — hasło + Setup Key MFA są u Mateusza, przeniesienie MFA na
    telefon klienta bez resetu konta wymaga tego Setup Keya; backupy
    (Część D instrukcji). Konto Resend, domena i skrzynka są WŁASNOŚCIĄ
    KLIENTA — inaczej niż w delung (Etap 7 pkt 1).
- **Poprawki wizualne przed Etapem 6 — WYKONANE** (2026-08-27, zgłoszenie
  Mateusza po przejrzeniu produkcji; branch `fix/poprawki-wizualne-2`).
  Dziewięć korekt, ZERO nowych mechanik ruchu; trzy z nich UNIEWAŻNIAJĄ
  wcześniejsze rozstrzygnięcia zapisane wyżej.
  - **1. Detal realizacji otwiera się PROSTO z zajawki 02 na `/`**
    (UNIEWAŻNIA `docs/analiza-realizacje.md` §2 pkt 4 „karty zajawki NIE
    dostają deep-linków do detalu — zostają płaskie linki na
    /realizacje/"): kafle karuzeli mobile i polaroidy desktop klonują
    `<template data-work-detail>` do wspólnego `#work-detail` (modal
    ≥1024 / sheet <1024), dokładnie jak na `/realizacje/` i jak w
    delungu — `open-detail.ts` był na to przygotowany od początku
    (jego nagłówek mówi „współdzielony przez siatkę /realizacje/ **i
    zajawkę strony głównej**"). Na listę przenoszą WYŁĄCZNIE CTA
    „Zobacz wszystkie realizacje" (`zaj-out` desktop / `zaj-bar` mobile)
    i mobilny kafel-licznik „JESZCZE N".
    - **GOTCHA (nowa, kosztowałaby zakrytą nakładkę)**: templaty
      i `<WorkDetailOverlay />` MUSZĄ stać POZA `main.home` (są
      w `index.astro` po `<Footer />`, jak w `realizacje.astro`).
      `.home` ma `isolation: isolate` (PaperBackdrop), więc `.dt-ov`
      z `z-index: 100` trafiłby do JEGO kontekstu układania, a `.hdr`
      (`z-index: 50`, rodzeństwo `main`) malowałby się NA modalu.
      Delung renderował nakładkę wewnątrz sekcji — u nas by nie zadziałało.
      Pilnuje tego kontrakt strukturalny w `home.spec.ts`.
    - Kafel zostaje `<a href={WORK_INDEX_PATH}>`, a NIE `<button>` jak na
      `/realizacje/`: tam bez JS pełna lista leży tuż obok, więc martwy
      klik nic nie kosztuje, a tu `href` to jedyne dojście do treści.
      JS robi `preventDefault` DOPIERO po udanym otwarciu — stąd
      `openWorkDetail()` zwraca teraz `boolean` (zmiana addytywna,
      `realizacje.astro` ignoruje wynik). Modyfikatory (Cmd/Ctrl/Shift)
      przepuszczane — „otwórz w nowej karcie" działa.
    - Kontekst projnav/licznika = kafle zajawki („REALIZACJA 01 / 03"),
      z dedupem po slugu: mobile i desktop to DWA komplety tego samego
      zbioru (dOnly/mOnly), bez dedupu licznik pokazywałby 6.
    - Lista „pierwsze 3 po `order`" wyjechała do wspólnego modułu
      `home-realizacje-data.ts` — czytają go kafle (`HomeRealizacje`)
      i templaty (`index.astro`), więc kopie nie mogą się rozjechać.
    - Koszt zmierzony (`pnpm build` vs build `main` w worktree):
      `/index.html` 49 042 → 72 063 B raw (+23 KB, ~+3 KB gzip — trzy
      templaty detalu); JS `/` rośnie o `open-detail` 8 093 B raw /
      2 795 B gzip + 520 B skryptu zajawki, czyli ~7 → ~15,5 KB raw
      (budżet LHCI 40 KB). **LHCI mierzy `/`, więc ten PR rusza budżety
      strony głównej.** Obrazy z `<template>` NIE są pobierane (treść
      inertna) — zero kosztu dla LCP.
  - **2. Zamrożenie stanu paska na czas KAŻDEJ nakładki**
    (`Navbar.astro`, `onScroll` dostał na wejściu
    `if (sheetOpen || document.body.style.position === "fixed") return`).
    `overlay.ts` blokuje scroll przez `body{position:fixed;top:-scrollY}`,
    co ZERUJE `window.scrollY`; flaga `sheetOpen` z poprawek po 4.6
    wstaje TYLKO dla menu mobilnego, więc detal realizacji gasił papierowe
    tło paska (zmierzone: solid=true → false → true). Czytamy teraz wprost
    blokadę z overlay.ts, więc bramka obejmuje każdą nakładkę.
    **Drugi, groźniejszy objaw złapany przy okazji**: stara wersja
    aktualizowała `lastY = y` PRZED sprawdzeniem flagi, więc powrót z 0 do
    zapamiętanej pozycji przy zamknięciu dawał `d = +1337` — dla auto-hide
    „gwałtowny scroll w dół" — i pasek CHOWAŁ SIĘ tuż po zamknięciu
    modala. Menu tego nie ujawniało (auto-hide jest desktop-only, menu
    mobile-only). Stąd pełny early-return zamiast samego `setSolid`.
  - **3. Placeholder pola 04 · OPIS** na `/kontakt/`: „Dom przysłupowy
    z 1820 r., …" → „Opisz swój problem lub zadaj pytanie. Im więcej
    szczegółów, tym lepiej." **Świadome odstępstwo od eksportu**
    (decyzja Mateusza). Kontrakt pól i przepływ maili BEZ ZMIAN, więc
    przegląd `/polityka-prywatnosci/` NIE był potrzebny — polityka
    wylicza dane, nie teksty podpowiedzi.
  - **4. Wskaźnik bieżącej strony w navbarze desktop = PODKREŚLENIE**
    (SPROSTOWANIE zapisu z 4.1 „design nie ma wskaźnika aktywnej strony,
    aria-current zostaje dla a11y" — **ma go**, tylko Claude Design
    renderuje bieżącą pozycję jako `<a>` BEZ `href` i łatwo ją przeoczyć).
    Eksporty dają DWA warianty, zależnie od tonu paska:
    `realizacje.html` → `1px solid rgba(87,101,74,.6)`,
    `obsluga-budowy.html` / `kontakt.html` → `1px solid currentColor`.
    Miejsce na kreskę było zarezerwowane od 4.1 (`.nav-link` ma
    `border-bottom: 1px solid transparent`), tylko nigdy jej nie
    zapalono; zamiast tego port dał `color: var(--hdr-accent)` — ciemną
    zieleń, która na ciemnym hero praktycznie znikała (zgłoszenie
    z `/obsluga-budowy/` i `/kontakt/`). Kolor TEKSTU wraca do koloru
    paska; `currentColor` sam podąża za tonem, więc po wejściu w `solid`
    kreska wraca do zieleni bez dodatkowej reguły.
  - **5. Submenu „O NAS" było NIEWIDOCZNE na 5 z 8 tras** — wszystkich
    z `tone="dark"` (ekipa, kompetencje, tradycja, obsługa, kontakt).
    Przyczyna to PRZECIEKAJĄCY TOKEN, nie brak stylu: `.drop-link` brał
    `color: var(--hdr-ink)`, a wariant `tone="dark"` przestawia
    `--hdr-ink` na krem `#f5efe3` — na nieprzezroczystym panelu `#fffdf8`
    daje to **kontrast 1,06 : 1** (zmierzone). Lekarstwo przywraca token
    NA PANELU (`.nav-drop { --hdr-ink: #211d18 }`), a nie łata samego
    `.drop-link` — każda przyszła treść panelu dostaje poprawny kolor za
    darmo. Po zmianie 16,48 : 1 (pozycja bieżąca, zieleń: 6,14 : 1).
  - **6. Ryciny hero nachodziły na kicker „01 · EKIPA EH/A"** (mobile).
    NIE była to rycina sekcji 01 (`.ek-ryc` stoi 157 px niżej), tylko
    `.hr-m2`/`.hr-m3` z HERO — kotwiczone do DOŁU hero i celowo zeń
    wystające (`bottom: -92px` / `-70px`), więc ich odległość od początku
    sekcji 01 nie zależy od wysokości ekranu. Zmierzony najgorszy
    przypadek przez CAŁY przejazd scrolla (parallax `[data-plxr]` ±15 px):
    hr-m2 **−25 px**, hr-m3 **−2 px** na pięciu profilach telefonów.
    Lekarstwo: `.ek-txt` padding-top 74 → **106 px** (+32) — przesuwa się
    TREŚĆ, ryciny hero nietknięte (decyzja Mateusza: „podoba mi się, jak
    ta rycina jest osadzona"). Po zmianie zapas 8–11 px / 31–34 px;
    `.ek-duo` się nie kurczy, dokument rośnie o 32 px. Zmiana TYLKO
    w sekcji 01 — jest jedyną, nad którą stoi hero.
  - **7. Gołąb na `/kontakt/` mobile miał uciętą głowę.** Element wystaje
    44 px poza prawą krawędź (szer. 168 px, `right: -44px`), a
    `.kt-social` ma `overflow: hidden` — ekran ucinał prawe ~26 %
    rysunku, czyli dokładnie głowę z dziobem. Lekarstwo:
    `.kt-social-ryc.mOnly { transform: scaleX(-1) }` — gołąb leci w lewo,
    głowa ląduje w kadrze, a poza krawędź wychodzi skrzydło. Kompozycja
    i kotwiczenie BEZ ZMIAN. **Selektor MUSI mieć `.mOnly`**:
    `.kt-social-ryc` to klasa WSPÓLNA obu wariantów, a reguła desktopowa
    nadpisuje tylko right/top/width — pierwsza wersja odbiła też rycinę
    desktopową (złapane kontraktem e2e).
  - **8. Ryciny desktopowe `/kontakt/` ucinane od DOŁU** (kałamarz
    i gołąb). Sekcje `.kt-write`/`.kt-social` mają `overflow: hidden`,
    a ryciny są od nich WYŻSZE: kałamarz 254–292 px w sekcji 142–164 px
    (wystaje 101–114), gołąb 272–318 px w sekcji 211–245 px (75–94).
    `overflow` jest potrzebny na MOBILE (tam ryciny celowo wychodzą za
    krawędź EKRANU), a na desktopie żadna nie wystaje w bok — zwalniamy
    więc wyłącznie oś PIONOWĄ.
    - **GOTCHA**: para `overflow-x: hidden` + `overflow-y: visible` NIE
      zadziała — przeglądarka podmienia wtedy `visible` na `auto` i robi
      ze sekcji scroller. Musi być `overflow-x: clip`, które tego nie
      wymusza. Kontrakt e2e pilnuje, że strona nie dostała poziomego
      scrolla.
    - **`.kt-formsec` dostał `position: relative`** — to jest to
      „chowanie się za kontenerem": był `static`, więc jego tło malowało
      się w warstwie tła bloków, czyli POD absolutną ryciną; po zmianie
      oba są pozycjonowane z `z-index: auto` i decyduje kolejność drzewa
      (`.kt-write` wcześniej → rycina POD formularzem).
    - Gołąb schowka nie potrzebuje: pod `.kt-social` jest 195 px wolnego
      papieru do stopki, a wystaje 80 px (zmierzone: kończy się 109–123 px
      nad stopką). To istotne — stopka jest ciemna, a rycina ma
      `mix-blend-mode: multiply`, więc wjechawszy na nią po prostu by
      zniknęła.
  - **9. Tag „KONTAKT 7 DNI W TYGODNIU · BUDOWA PN–PT 8–16" zostawiał
    sierotę** — na `/kontakt/` I w zajawce 06 na `/`. Jeden ciąg ma
    326 px, a kolumna mobile 260–326 px: przy 375 px w drugim wierszu
    zostawało SAMO „16", przy 360 px „8–16", a przy 390 px stał dokładnie
    na styk (326 = 326), więc pękał od byle zmiany metryki fontu.
    Na `/` było gorzej — łamał się na KAŻDEJ szerokości mobilnej,
    a na desktopie 1366/1440 też zostawiała się sierota („8–16" i „16").
    Lekarstwo w obu miejscach: dwa człony z `white-space: nowrap`
    - kropka jako osobny `<span>`; mobile układa je w kolumnie, desktop
      skleja. Dzięki `nowrap` łamanie ZAWSZE wypada na kropce.
    * **GOTCHA specyficzności**: wyłączenie separatora musi iść przez
      `:not(.kt-tag-sep)` na regule blokowej, a NIE osobną regułą
      `.kt-tag-sep { display: none }` — ta ma (0,1,0) i przegrywa
      z `.kt-tag-hours > span` (0,1,1), przez co kropka zostawała jako
      TRZECI wiersz.
  - **10. Wskaźnik ładowania wideo w podglądzie realizacji** (zgłoszenie
    Mateusza: „widać tylko kadr, użytkownik myśli, że to zdjęcie").
    Przyczyna: `open-detail.ts` chował podpowiedź na zdarzeniu **`play`**,
    które leci NATYCHMIAST po wywołaniu `play()`, zanim spadnie choćby
    bajt. Zmierzone `play` → `playing` na pliku z R2 (throttling CDP):
    **0,65 s** bez ograniczeń (0,39 s przy ciepłym cache), **2,0 s** na
    Fast 3G, **7,5 s** na Slow 3G; do tego `waiting` W TRAKCIE filmu
    (3× na Fast 3G) — tam też nie było żadnego znaku.
    - Slajd podglądu ma teraz TRZY ROZŁĄCZNE stany: spoczynek
      („…, aby obejrzeć") → `is-loading` („POCZEKAJ, ŁADUJĘ WIDEO"
      - kropki) → `is-playing` (bez znaków). `play`/`waiting`/`stalled`
        uzbrajają, `playing` gasi, `pause`/`error`/`abort` wracają do
        podpowiedzi. Plakietka to TA SAMA co podpowiedź — podmieniamy
        treść, nie wprowadzamy nowego znaku wizualnego. Ikonka kamery
        zostaje widoczna przy ładowaniu (film jeszcze nie gra).
    - **Stany MUSZĄ być rozłączne**: `.is-playing` chowa CAŁĄ plakietkę,
      więc przy zacięciu w trakcie (`waiting`) wskaźnik byłby niewidoczny
      dokładnie wtedy, gdy jest najbardziej potrzebny — `armLoading`
      zdejmuje `is-playing` przed zapaleniem `is-loading`.
    - Trzy stałe w `work-config.ts` (importują je testy):
      `VIDEO_LOADING_DELAY_MS = 400` (próg zapłonu — zjada w całości
      przypadek „film w cache", gdzie wskaźnik w ogóle się nie pokazuje),
      `VIDEO_LOADING_MIN_MS = 600` (minimalny czas widoczności — przy
      progu 250 ms plakietka mignęła na **121 ms**, a migający komunikat
      jest gorszy niż jego brak), `VIDEO_LOADING_TIMEOUT_MS = 15 000`
      (bezpiecznik: iOS Low Power Mode potrafi odrzucić `play()` po
      cichu, bez `error` — plus `.catch()` na `play()`).
    - Kropki: TRZY osobne `@keyframes` o tym samym cyklu 1,2 s i różnym
      PROGU zapalenia (25/50/75 %). Jedna animacja + `animation-delay`
      NIE działa — delay przesuwa cały cykl, więc kropki gasłyby po
      kolei i w odwrotnej kolejności. Rysuje je `content: "."` z
      `::before`, bo między sąsiednimi `<b>` prettier wstawia białe
      znaki, które renderują się jako spacje („. . ." zamiast „...").
      Bez ruchu (reduce) kropki są WIDOCZNE i statyczne.
    - Zmierzone po zmianie: cache ciepły — wskaźnik NIE pokazuje się
      wcale; Fast 3G — 1448 ms; Slow 3G — 6725 ms; WebKit bez
      throttlingu — 645 ms (minimum zadziałało).
    - **Trzecie świadome odstępstwo od „mechanizm work 1:1"** (po
      klawiaturze ←/→ z E7 i `boolean` z `openWorkDetail`), addytywne:
      dochodzą listenery i klasa, przepływ otwierania/klonowania/
      nawigacji nietknięty.
  - Korekty a11y NIE były potrzebne — allowlista axe dalej **PUSTA**.
    Kontrast submenu poprawiony z 1,06 na 16,48 : 1 (pkt 5).
  - Testy: nowe kontrakty w `home.spec.ts` (detal z zajawki + kontrakt
    „nakładka poza main.home" + tło paska przeżywa otwarcie detalu +
    ryciny hero vs kicker 01 przez CAŁY przejazd scrolla + tag godzin
    06), `navigation.spec.ts` (kreska per ton, powrót do zieleni po
    solid, czytelność submenu na trzech ciemnych trasach),
    `kontakt.spec.ts` (tag godzin, odbicie gołębia per próg, sonda
    „ryciny wychodzą poza sekcję" + brak poziomego scrolla),
    `work-index.spec.ts` (wskaźnik ładowania na OBU progach + helper
    `showEntry`). Bramki 2026-08-27: format/lint/typecheck/unit(86)/
    build/e2e(**664 passed / 500 skipped**, było 598/482) zielone.
  - **LEKCJA: kruchy test na wyścigu z timerem.** Pierwsza wersja
    kontraktu wskaźnika asertowała „jeszcze nie zapalone" zaraz po
    `waiting` — zielona w izolacji, CZERWONA w pełnym przebiegu, bo
    ścigała się z timerem 400 ms. Przepisana na pomiar czasu WEWNĄTRZ
    przeglądarki (`MutationObserver` + `performance.now()`), który
    sprawdza faktyczny kontrakt „nie migamy". Trzy kolejne pełne
    przebiegi zielone. Wzorzec do reużycia przy każdym kontrakcie
    opartym na opóźnieniu.
  - **LEKCJA: zielony test wizualny NIE znaczy „baseline aktualny".**
    W tej sesji na 34 zmienione pliki tylko **10 świeciło na czerwono** —
    reszta to nieaktualna treść mieszcząca się pod per-shot
    `maxDiffPixelRatio`. Klasyczny przykład: placeholder pola OPIS
    zmienia ~1500 px na KAŻDYM z sześciu `kontakt-full`, ale desktopowe
    obrazy są 2–3× większe, więc ta sama różnica schodzi pod próg
    0.001 (limit dla 1920×2537 to ~4871 px). Zasięg trzeba mierzyć
    porównaniem render-do-renderu (build `main` w `git worktree` albo
    cofnięcie reguły przez `page.addStyleTag`), a nie listą czerwonych.
    ⚠️ Przy takim pomiarze: surowy diff kanałów ≠ liczba z logu
    Playwrighta (ta jest PERCEPCYJNA) — własne liczby mówią WYŁĄCZNIE
    „czy render się zmienił", nigdy „czy test zaświeci". I zawsze
    weryfikować szum bazowy dwoma identycznymi przebiegami (tu: 0 px).
  - **Zasięg baseline'ów: 34 pliki na platformę mają NIEAKTUALNĄ treść,
    ale realnie przepisanych zostało 10** — patrz lekcja o trybie
    `changed` niżej. Pełna lista tras, których render się zmienił
    (🔴 = przekroczyło próg i zostało zregenerowane):
    - `index-full` × 3 mobile 🔴 (pkt 6 — dokument +32 px, i pkt 9)
    - `index-full` × chromium-1366 (820 px) i firefox-desktop (887 px) —
      pkt 9, pod progiem
    - `kontakt-full` × 3 mobile 🔴 (pkt 3, 7, 9) i × 3 desktop (pkt 4, 8)
    - `kontakt-top` × chromium-pixel-5 🔴 (1722 px) i webkit-iphone-14
      (42 px, powtarzalne) — pkt 9; **webkit-iphone-se: 0 px, bez zmian**
    - `kontakt-top` × 3 desktop (pkt 4, 8)
    - `chrome-bar` × 3 desktop 🔴 (pkt 4)
    - `chrome-dropdown`, `work-index-top`, `work-index-full` × 3 desktop
      (pkt 4) — 9 plików
    - `obsluga-top`, `obsluga-full` × 3 desktop (pkt 4) — 6 plików
    - **ZERO plików**: pkt 1 i 2 (potwierdzone trzema pełnymi przebiegami
      wizualnymi) oraz pkt 10 — `.dt-hint-load` ma `display: none`,
      a oba zrzuty wideo są bezpieczne z definicji: `work-detail-video`
      fotografuje galerię (film nie gra), a `work-detail-fullscreen`
      klika PIERWSZY slajd, który regułą projektu zawsze jest zdjęciem.
  - **LEKCJA: `--update-snapshots` przepisuje TYLKO zrzuty powyżej progu**
    (Playwright 1.61, domyślny tryb `changed`). Workflow baseline'ów
    ruszył **10 plików z 34**, których render realnie się zmienił —
    dokładnie ten sam zbiór, który świecił na czerwono, i ANI JEDNEGO
    intruza. Pozostałe 24 zostają ze świadomym, drobnym długiem: ich
    różnice mieszczą się pod per-shot `maxDiffPixelRatio`, więc Playwright
    uznaje je za nieistotne percepcyjnie. **Nie forsowaliśmy
    `--update-snapshots=all`** — te 24 pliki ważą **43,3 MB na platformę
    (86,6 MB dla obu)**, a bloby PNG zostają w historii git na zawsze;
    to zła wymiana za różnice, których nikt nie zobaczy. Konsekwencja do
    zapamiętania: przy NASTĘPNEJ zmianie na tych trasach diff pokaże
    sumę starej i nowej różnicy — jeśli wyjdzie „za duży", sprawdź tę
    listę, zanim uznasz to za regresję.
  - **NOWY ZNANY INTRUZ: `kompetencje-full-open` na `webkit-iphone-se`.**
    Wyszedł dopiero w przebiegu kontrolnym po bot-commicie (11. czerwony
    obok oczekiwanych 10), a w IZOLACJI jest zielony w trzech kolejnych
    przebiegach — czyli flake wg definicji `testing.md`. To ta sama klasa
    co próg `FULLOPEN_MAX_DIFF_RATIO` podniesiony w 4.5 cz. 1
    (dwustanowa pętla parallaxu przy rozwiniętych akapitach), tyle że
    dotąd widziana na `webkit-iphone-14`. Trasa kompetencji NIE jest
    dotknięta żadną z poprawek tej sesji (zmierzony pasek nawigacji na
    niej: 0 px). **Przy `pnpm test:visual:update` sprawdzić, czy się nie
    przepisał, i przywrócić** — dopisz go do listy obok `ekipa-top` SE,
    `index-full` SE/14, `work-index-full` SE i `kompetencje-full`
    firefox-desktop.
  - **ZNANY, NIETKNIĘTY**: w podglądzie pełnoekranowym na desktopie
    plakietka nachodzi na przycisk `×` o 44 px — stan ZASTANY od 4.3
    (hint w spoczynku ma prawą krawędź na 1906 px i `×` też: 1862–1906),
    nie regresja tej sesji. Dotąd rzucało się w oczy rzadko (hint
    w podglądzie widać tylko po pauzie); od pkt 10 plakietka pojawia się
    przy każdym wolniejszym starcie. Lekarstwo = jedna reguła
    (`right: 64px` dla hintu w `.lb-media`); decyzja Mateusza odłożona.
  - UWAGI dla Etapu 6: LHCI mierzy `/`, a strona główna urosła o ~23 KB
    HTML i ~8 KB JS (pkt 1) — **odczytać budżety z pierwszego runa CI
    tego PR-a** i dopiero potem wracać do audytu subsetów fontów.
- **Etap 6 (SEO, pomiar, polish) — WYKONANY** (2026-08-27/29; branch
  `feat/etap6-seo`). Pięć pozycji kodowych; dwie z nich UNIEWAŻNIAJĄ
  zapisy wyżej, a jedna (fonty) była największym długiem projektu.
  - **1. JSON-LD podpięty.** Stan zastany zweryfikowany na `dist`:
    **0 wystąpień** `application/ld+json`, a `seo.spec.ts` miał
    strażnik ODWROTNY („JSON-LD nie występuje przed Etapem 6") —
    do wymiany, nie do dopisania obok. Teraz `/kontakt/` =
    `localBusiness()` (`HomeAndConstructionBusiness` + `geo`), `/` =
    `webSite()` (`@graph`: `WebSite` + samodzielna `Organization`),
    oba przez `<JsonLd slot="head" …>`. Pozostałe 6 tras: 0 węzłów
    (kontrakt).
    - **`geo`**: 50.973319, 15.675724 (Strzyżowiec 30 — współrzędne
      podał Mateusz; zaokrąglone do 6 miejsc ≈ 0,1 m, dalsze cyfry to
      szum odczytu z mapy). Liczby, nie ciągi.
    - **Bazą URL-i jest `Astro.site`, nie `Astro.url`** — świadome
      odstępstwo od wzorca canonicala w `BaseLayout`: `@id` to
      identyfikator firmy i musi być TEN SAM na produkcji, preview
      i w dev, inaczej `Organization` z `/` i firma z `/kontakt/`
      przestają być tym samym bytem.
    - Koszt zmierzony (build `main` w `git worktree`, ta sama maszyna):
      `/` 72 636 → 73 436 B raw (+800), gzip 12 988 → 13 288 (+300);
      `/kontakt/` 23 634 → 24 666 (+1032), gzip 7 133 → 7 564 (+431).
    - **Walidacja `validator.schema.org`: 0 błędów / 0 ostrzeżeń** na
      obu trasach. API zmieniło parametr — działa `POST` z polem
      **`html`** (nie `textValue`/`url`); `textValue` zwraca
      `fetchError: NOT_FOUND`, a nadużycie kończy się `429`.
    - ⚠️ **ZMIERZONE, nierozstrzygnięte**: walidator przy `@graph`
      z `publisher: {"@id": …}` raportuje **1 obiekt (sam WebSite)** —
      identycznie jak przy `publisher` zagnieżdżonym inline, czyli
      w wariancie, którego zakazuje lekcja D-E6. Bez `publisher` widzi
      **2 obiekty**. Wszędzie 0 błędów. Nie rozstrzygnięto, czy to
      zwijanie WIDOKU, czy utrata tripli — zrzut surowej odpowiedzi
      przerwał limit 429. **Decyzja Mateusza: zostawiamy `publisher`**
      (utrata realnej krawędzi semantycznej po to, żeby UI walidatora
      pokazał dwa kafelki, to zła wymiana). Kandydat do domknięcia.
  - **2. Ikony: „placeholdery z 19.08" to była NIEPRAWDA** (SPROSTOWANIE
    zapisu z Etapu 0 i `capture-scripts.md`). Uruchomienie
    `make-icons.mjs` bez zmian dało wyjście **bajt w bajt identyczne**
    z plikami w `public/` — to był już finalny wynik z prawdziwego
    wektora, tylko nikt go po Etapie 0.4 nie przejrzał. Wartość była
    w tym, CO w tych plikach jest:
    - **Kadr**: znaczek jest PODŁUŻNY (1,42:1), więc wpisany w kwadrat
      zostawiał **41 % pustej wysokości**, i to niesymetrycznie —
      marginesy 41/42 lewo-prawo, ale **81 górny wobec 129 dolnego**
      (render 512). Teraz przycięcie do bboxu tuszu + wyśrodkowanie
      z `ICON_PAD = 6 %`: marginesy **31/31/98/98**, znak z 83,8 % →
      88 % szerokości kadru.
    - **16 px = szara plama**: monogram jest włosowy, kreski schodzą
      poniżej piksela. Rastry **≤ `ICON_BOLD_MAX_PX` (32)** dostają
      obrys `ICON_BOLD_STROKE` (700 jednostek wewnętrznych svg);
      48/180/192/512 zostają WŁOSOWE. Kontener ICO trzyma osobne
      obrazki per rozmiar — dokładnie po to jest. Próg 32 px, bo przy
      dpr 2 przeglądarka bierze do zakładki obrazek 32 px i rysuje go
      w 16 CSS px.
    - **`public/favicon.svg` stał się GENERATEM** (było: bajtowa kopia
      `src/assets/logo/eha-logo-sign.svg`, dwa pliki bez powiązania).
      To nie kosmetyka: Chrome/Firefox/Safari wolą
      `rel=icon type="image/svg+xml"`, więc wykadrowanie samych rastrów
      dałoby INNĄ IKONĘ zależnie od przeglądarki. Skrypt przelicza mu
      sam `viewBox` (ścieżek nie rusza); SVG i `icon-512.png` mają ten
      sam kadr **z dokładnością do 1 px**. `eha-logo-sign.svg`
      (maska CSS Navbara i stopki) NIETKNIĘTY. Strażnik `GENERAT:`
      w `seo.spec.ts`.
      ⚠️ **Granica poprawki**: pogrubienie NIE dotyczy SVG (SVG nie zna
      rozmiaru docelowego), więc przy dpr 1 przeglądarka preferująca
      SVG dalej dostanie wersję włosową. Przy dpr 2 rysuje się w 32 px
      i jest czytelna. Domknięcie = osobny, cięższy wariant znaku,
      czyli decyzja projektowa — ODŁOŻONE.
    - Tło `og-image` → `#f5efe3` (token `--bg`; było `#f4f1ea`).
      `site.webmanifest`: `theme_color`/`background_color`
      `#ffffff` → `#f5efe3` — manifest został pominięty przy korekcie
      Etapu 4.2 (białe dawało biały pas na Androidzie).
    - Rozmiary: favicon.svg 22 279 → 22 157, favicon.ico 2 068 → 2 491,
      apple-touch 3 009 → 3 776, icon-192 3 109 → 4 063, icon-512
      7 611 → 10 738, og-image 6 687 → 6 720 B (razem +7,2 KB).
      Żaden z tych plików NIE jest na ścieżce krytycznej.
  - **3. AUDYT SUBSETÓW FONTÓW — dług wiszący od Etapu 3, zamknięty.**
    - Diagnoza: skan tekstu 8 tras + treści CMS pokazał, że z całego
      zakresu `latin-ext` (~800 znaków) serwis używa **DOKŁADNIE 16
      kodów** — polskich `ĄąĆćĘęŁłŃńŚśŹźŻż`, i niczego więcej
      (`←`/`→` są poza oboma zakresami, jak dotąd). Za te 16 glifów
      płaciliśmy **274 576 B** w sześciu plikach; sam `latin-ext`
      Garamonda (113 928 B) był **2,6× cięższy** niż jego `latin`.
    - Lekarstwo: `scripts/subset-fonts.mjs` (nowa devDependency
      `subset-font` — harfbuzz; wzorzec `sharp` w `optimize-images.mjs`)
      tnie te sześć plików do polskiego alfabetu. Generaty
      w `src/assets/fonts/` (**27 412 B**, commitowane) — w `src/`,
      a nie `public/`, żeby przeszły przez hashowanie Vite i dostały
      `immutable`.
    - `src/styles/fonts.css` (NOWY) — 9 WŁASNYCH `@font-face`. Kroje
      ZMIENNE nie mają w Fontsource wejść per subset, więc ich
      `index.css` wyleciał w całości; Plex Mono ma `latin-400/500/600.css`
      i dalej idzie gotowcem. **Zero polegania na kolejności kaskady** —
      dla każdego zakresu istnieje dokładnie JEDNA deklaracja.
      Deskryptory (`font-display`, zakresy wag, `unicode-range`)
      przepisane 1:1 z arkuszy Fontsource'a.
    - **GOTCHA Vite**: trzy subsety mono (2,6–3,4 KB) wpadły pod
      domyślny `assetsInlineLimit` (4096 B) i Vite wkleił je **jako
      base64 do CSS**, czyli ~11,5 KB bajtów kroju wylądowało
      w arkuszu BLOKUJĄCYM RENDER zamiast dogrywać się przez
      `font-display: swap`. Stąd `assetsInlineLimit` wyłączony dla
      `.woff2` w `astro.config.mjs` (pozostałe assety bez zmian).
    - **GOTCHA CSS**: `*/` wewnątrz komentarza (`@fontsource*/index.css`)
      zamyka komentarz — parser Tailwinda 4 wywraca build z mylącym
      „Unterminated string".
    - Pomiar (ciała odpowiedzi, `/`, mobile, ten sam build produkcyjny):
      fonty **457 780 → 210 616 B**, CSS **106 390 → 98 723**
      (Fontsource deklarował ~35 `@font-face`, my 12), dokument
      72 636 → 73 442 (JSON-LD), **razem 1 364 096 → 1 110 071 B
      (−254 025)**. Liczba żądań bez zmian (43). `dist`: **35 plików
      woff2 / 816 884 B → 12 / 210 616 B**.
    - LHCI lokalnie, oba buildy pod rząd na tej samej maszynie:
      `/` perf 0,74 → **0,81**, LCP 6019 → **4749 ms**, total 1123 →
      **881 KB**; `/polityka-prywatnosci/` perf 0,79 → **0,89**,
      LCP 4825 → **3456 ms**, total 611 → **369 KB**.
    - **ZASIĘG BASELINE'ÓW = ZERO, zmierzone TRZEMA drogami** (to nie
      jest przypadek „zielone, ale nieaktualne"):
      (1) metryki tekstu — szerokości `ĄĆĘŁŃŚŹŻ` przy wagach 400/800,
      100/700, 400/600 + italik, w chromium/webkit/firefox: identyczne
      co do TRZECIEGO miejsca po przecinku z buildem `main`
      (495,406 / 507,500 / 298,500 …); oś zmiennej wagi żyje;
      (2) rasteryzacja — 6 par (oryginał vs subset) × 3 silniki
      × 4 rozmiary (11/16/28/96 px) × wagi, dpr 2: **0 różnych pikseli,
      max delta kanału 0**;
      (3) pełny zestaw wizualny: 126 passed.
    - Kontrakt `tests/unit/fonts-subset.test.ts`: znak z `latin-ext`
      spoza subsetu w źródłach ALBO w treści z panelu = czerwony test
      z instrukcją. Bez niego taki znak narysowałby się krojem
      zastępczym i NIKT BY NIE ZAUWAŻYŁ (layout się nie wywraca).
    - Zakres znaków = **sam polski, świadomie**. Zmierzone rozszerzenie
      o czeski/słowacki: 27 412 → **40 844 B** (+13,4 KB) na scenariusz,
      który nie wystąpił, a strażnik i tak go złapie.
  - **4. Budżety LHCI — przejrzane w PR #21 BEZ ruszania progów; ratchet
    wszedł OSOBNYM commitem po zielonym CI (opis niżej, „Domknięcie
    Etapu 6").**
    - `main` po merge PR #20 był CZERWONY (run 33073106228): mobile LCP
      `/` **5446,77 ms** przy budżecie 5000, perf 0,77.
    - **Kluczowa liczba: wariancja runnera to ±1300 ms na LCP przy
      ZEROWEJ zmianie bajtów.** Run PR #20 (33071049182) i run `main`
      po merge mają `resource-summary` identyczne CO DO BAJTA
      (script 13 043, font 461 443, image 631 935, total 1 150 024),
      a dały FCP 1144 → 2308 i LCP 4153 → 5447. Każdy próg bliżej niż
      ~1,3 s od mediany zamieni bramkę w loterię — dlatego **LCP 5000
      zostaje**, mimo że mediana jest dziś dużo niżej.
    - `total ≤ 1,2 MB` miał przed tą sesją **4,2 % zapasu**
      (1 150 024 z 1 200 000); po audycie fontów ~25 %. Zapas ma
      pracować na Etap 7 — nie zacieśniamy.
    - **Warn `resource-summary:font:count ≤ 8` daje 12 od Etapu 4.2
      i nigdy nie zgaśnie**: subsetowanie tnie BAJTY, nie żądania;
      zejście do 8 = usunięcie kroju albo wagi, czyli zmiana designu.
      Ostrzeżenie, które świeci zawsze, przestaje być sygnałem.
    - KANDYDAT na OSOBNY commit po zielonym CI tej gałęzi: warn count
      8 → 12; NOWY error `resource-summary:font:size` ≤ 230 000
      (ratchet od zmierzonych 210 616 B, ~9 % zapasu); `numberOfRuns`
      3 → 5. W `lighthouserc.cjs` zmieniony WYŁĄCZNIE komentarz
      (`git diff` bez ani jednej linii z progiem).
  - **5. Polityka prywatności — przegląd PRAWNY, nie tylko data.**
    Zgoda Mateusza na modyfikację treści („byle prawnie jak najlepiej").
    - **Data rozdzielona na DWIE** (UNIEWAŻNIA zapis z 4.6 „OBOWIĄZUJE
      OD 01.09.2026 / WERSJA 1.0"). Pierwotna wartość leżała
      w PRZYSZŁOŚCI, a serwis przetwarza dane od **2026-08-26**
      (formularz na produkcji: Turnstile/WAF widzą IP, Resend wysyła
      pocztę), w Etapie 6 dochodzą Web Analytics i zgłoszenie sitemapy.
      Opublikowany dokument mówiący o sobie „jeszcze nie obowiązuję" to
      dokładnie ten rozjazd, którego ta strona ma nie dopuszczać.
      Teraz: `EFFECTIVE_DATE` = **25.08.2026** (dzień pierwszej
      publikacji — ZWERYFIKOWANY w gicie: commit `79d4842`, merge do
      `main`; data wcześniejsza byłaby fikcją, bo dokumentu nie było),
      `UPDATED_DATE` = **29.08.2026** (dzień redakcji; sesja stała dwa
      dni, więc wartość poszła za dniem realnego wyjścia zmiany),
      `VERSION` = **1.1**. Sekcja 09 obiecywała „istotne zmiany będą
      odnotowane nową DATĄ OBOWIĄZYWANIA" — co w tej konstrukcji byłoby
      nieprawdą, więc przepisana na numer wersji + datę aktualizacji.
    - **Wykaz danych statystyki był ZAMKNIĘTY i NIEPEŁNY.** Zdanie
      „Zliczane są **wyłącznie** odsłony, adresy podstron, kraj oraz
      rodzaj urządzenia i przeglądarki" pomijało trzy rzeczy, które
      Cloudflare Web Analytics realnie zbiera (zweryfikowane
      w `developers.cloudflare.com` + blogu wdrożeniowym, 2026-08-27):
      wymiary to **Country, Host, Path, Referer, Device type, Browser,
      Operating system, Navigation type** plus odsłony/wizyty,
      **page load time i Core Web Vitals**. Brakowało ODSYŁACZA
      (a to na nim liczą się „wizyty"), SYSTEMU OPERACYJNEGO
      i POMIARÓW SZYBKOŚCI. Dziś kierunek rozjazdu jest nieszkodliwy
      (deklarujemy coś, czego nie zbieramy) — po włączeniu Analytics
      stałby się szkodliwy. **Warunek konieczny dla zadania B6.**
    - **Prawo sprzeciwu wyodrębnione — art. 21 ust. 4 RODO** („jasno
      i ODRĘBNIE od wszelkich innych informacji"). Było pozycją 05
      w wyliczance sześciu praw, a całe przetwarzanie stoi na
      art. 6 ust. 1 lit. f. Teraz własny, wyróżniony akapit z opisem
      skutku sprzeciwu.
    - **Brak IOD powiedziany wprost — art. 13 ust. 1 lit. b** („jeżeli
      ma to zastosowanie"). Obowiązku nie ma (art. 37 ust. 1), ale
      milczenie czyta się jak przeoczenie.
    - **Termin odpowiedzi — art. 12 ust. 3**: „bez zbędnej zwłoki,
      najpóźniej w ciągu miesiąca".
    - **Retencja statystyki — art. 13 ust. 2 lit. a**: było odesłanie
      („zgodnie z ich politykami retencji"), jest liczba — pełne dane
      **7 dni**, potem tylko postać **próbkowana (~10 % zdarzeń)**.
      ⚠️ Cloudflare pisze „aggregated down to around 10%", co jest
      PRÓBKOWANIEM, nie agregacją — pierwsza redakcja tego zdania była
      nieścisła i została poprawiona.
    - Dopisane, dlaczego nie ma banera cookie (nic nie zapisujemy
      w urządzeniu — Cloudflare: „We don't use any client-side state,
      like cookies or localStorage"; „We don't «fingerprint»
      individuals via their IP address, User Agent string").
    - Zweryfikowane i NIEZMIENIONE: administrator z NIP/REGON,
      podstawy prawne per cel, odbiorcy, transfer poza EOG (SCC + DPF),
      retencja korespondencji, skarga do PUODO, dobrowolność, brak
      decyzji automatycznych, sloty antyscrapingowe (D-CH5).
  - **Testy**: unit **91 passed** (było 86 — doszły geo i cztery
    kontrakty subsetów); e2e — `seo.spec.ts` przepisany (strażnik
    odwrotny → 4 kontrakty JSON-LD + `GENERAT:` faviconu + kolory
    manifestu), `policy.spec.ts` +3 kontrakty (data nie z przyszłości,
    obowiązkowe elementy art. 13/21, kompletność wykazu statystyki).
  - **ZASIĘG BASELINE'ÓW: tylko `/polityka-prywatnosci/`, 9 z 12
    zrzutów czerwonych.** `polityka-full` × 6 profili (dokument urósł
    o 5 akapitów: 1366 4822→5179, 1920 5726→6168, SE 7519→8503 px;
    ratio 0,16–0,26) oraz `polityka-top` × 3 desktopy (2 385 / 11 131 /
    11 595 px). **`polityka-top` × 3 mobile przechodzi na ZIELONO, ale
    ma nieaktualną treść** — zmierzone przy progu zbitym do zera:
    **42–43 px** (stara data i „WERSJA 1.0"). Podręcznikowy przypadek
    lekcji „zielony ≠ aktualny". **Decyzja: `--update-snapshots=all`
    ZAWĘŻONE do `tests/visual/polityka.spec.ts`** — 24 pliki (12 na
    platformę). `polityka-full` (~38 MB obu platform) i tak jest
    przepisywane, więc dołożenie `polityka-top` (**6,7 MB**) podnosi
    koszt trasy o 17 %; alternatywą była nieaktualna DATA DOKUMENTU
    PRAWNEGO w baselinie. Inna klasa decyzji niż odrzucone 86,6 MB
    z poprzedniej sesji. Fonty i ikony: zasięg ZERO (zmierzone).
  - **LEKCJA: pomiar „ile realnie się rozjechało" przez zbicie progu
    do zera.** Zamiast zgadywać, czy zielony zrzut ma aktualną treść,
    ustaw w specu na czas JEDNEGO przebiegu `maxDiffPixelRatio: 0`
    i `maxDiffPixels: 0`, odczytaj liczbę i przywróć plik (`git diff`
    na specu musi wyjść czysty). Żaden baseline nie jest przy tym
    ruszany. To jest tańsze i pewniejsze niż budowanie `main`
    w worktree.
  - **LEKCJA: `git worktree` + symlink do `node_modules` psuje build
    Tailwinda.** `pnpm build` w worktree wywraca się na sprawdzeniu
    zależności, a `npx astro build` przechodzi, ale utility w rodzaju
    `font-serif` nie powstają — strona renderuje się z domyślnym
    stosem Tailwinda. Objaw przy pomiarze: `getComputedStyle(h1)`
    zwraca `ui-sans-serif, system-ui…` zamiast Garamonda. Zanim
    porównasz cokolwiek z buildem `main`, SPRAWDŹ, że serwowana strona
    ma właściwe kroje.
  - **LEKCJA: port 4400 na maszynie Mateusza zajmuje `preview`
    delunga.** Pomiar poszedł przeciwko CUDZEJ stronie i dał bezsensowne
    liczby (w HTML był `KategorieSheets.css`, którego eha nie ma).
    Przy ręcznym `astro preview` zawsze zweryfikuj, CO serwuje port —
    np. `curl -s localhost:PORT | grep -o 'BaseLayout[^"]*css'`.
  - **Domknięcie Etapu 6 — panele, ratchet i DWA SPROSTOWANIA**
    (2026-08-29, po merge'u PR #21 jako `f92bf4e`).
    - **Panele WYKONANE**: Cloudflare Web Analytics (szczegóły niżej),
      Google Search Console — property **domenowa** `pracownia-eha.pl`
      zweryfikowana metodą „Dostawca nazwy domeny" (integracja
      Cloudflare'a dodała TXT sama, bez duplikatu; apeks ma teraz DWA
      rekordy TXT: SPF klienta + `google-site-verification=vwkgyDGE…`,
      MX/\_dmarc/`send.send` NIETKNIĘTE — zweryfikowane `digiem` przed
      i po), sitemapa `https://pracownia-eha.pl/sitemap-index.xml`
      przesłana; UptimeRobot — monitor **Keyword** („incident when
      keyword does NOT exist", fraza `Pracownia EH/A`, 5 min, alert na
      mail Mateusza). Świadome odstępstwo od instrukcji, która mówiła
      HTTP(s): keyword łapie dodatkowo „200, ale pusta strona" — przy
      buildzie statycznym realniejsza awaria niż padnięcie hostingu;
      fraza zweryfikowana w SUROWYM HTML (5 wystąpień na „/", m.in.
      w JSON-LD i `og:title`), więc nie wymaga JS.
      ⚠️ **Konto UptimeRobot zostaje przy Mateuszu** (alerty są dla tego,
      kto naprawia), inaczej niż Resend. Search Console założona na jego
      koncie Google obok `delung.pl` — klienta dodać jako WŁAŚCICIELA
      w Etapie 7 (`Ustawienia → Użytkownicy i uprawnienia`), nie
      przenosić property.
    - **SPROSTOWANIE 1 — Web Analytics był włączony od 2026-08-22, a nie
      „wchodzi w Etapie 6"** (unieważnia zapis w instrukcji wykonawczej
      §Etap 6 pkt 3 ORAZ moją diagnozę w pkt 5 wyżej). Witryna
      w panelu ma „Created 7 days ago" i „Automatic setup" — powstała
      razem z domeną w Etapie 1B. Realnym zadaniem Etapu 6 było
      **przestawienie trybu**: stało na **„Enable, excluding visitor
      data in the EU"**, czyli beacon NIE był wstrzykiwany odwiedzającym
      z UE. Dla serwisu PL-only znaczyło to, że nie zbieraliśmy
      praktycznie nic — te 12 odsłon w panelu to ruch spoza UE (boty).
      Po przełączeniu na **„Enable"** beacon pojawił się w 15 sekund.
    - **SPROSTOWANIE 2 — wniosek z A5 był ODWRÓCONY.** Pisałem
      „deklarujemy statystykę, której nie zbieramy" (kierunek
      nieszkodliwy). Prawda była gorsza: **zbieraliśmy** (choć śladowo,
      bo tylko spoza UE) **przy niepełnym wykazie danych** w
      opublikowanym dokumencie. Poprawka wykazu z pkt 5 nie była więc
      zapobiegawcza, tylko NAPRAWCZA — i dobrze, że weszła na produkcję
      PRZED przestawieniem trybu. Kolejność wyszła właściwa, choć
      z innego powodu, niż zakładałem.
    - **Beacon — zmierzone**: wstrzykiwany na `pracownia-eha.pl`
      i `www`, **NIE na `pages.dev`** (ruch z preview nie zaśmieca
      statystyk). `<script type="module">` z SRI, token jawny z natury.
      **28 467 B raw / 9 509 B gzip** (moje wcześniejsze „~6 KB" było
      błędne). **Zero wpływu na LHCI** — beacona nie ma w `dist`,
      a `lighthouserc*.cjs` mierzy `staticDistDir: "./dist"`.
    - **RATCHET budżetów** (osobny commit, decyzja Mateusza) na podstawie
      zielonego CI **run 33256736588**: mobile „/" perf **0,84** /
      LCP **4261 ms** / total **902 376 B**; `/polityka-prywatnosci/`
      **0,92** / **3341 ms** / **378 221 B**; desktop „/" **0,99** /
      888 ms, polityka **1,00** / 732 ms; fonty **214 267 B** (12 plików)
      na obu trasach. Wobec czerwonego `main` sprzed Etapu 6
      (run 33073106228): perf 0,77 → 0,84, LCP **5447 → 4261 ms**,
      total **1 150 024 → 902 376 B**. Ciekawostka o precyzji: z rozmiarów
      plików przewidywałem oszczędność 247 164 B, CI zmierzył **247 176 B**
      — różnica 12 bajtów.
      Zmienione TRZY rzeczy: warn `font:count` 8 → **12** (opis stanu),
      NOWY error `font:size` ≤ **230 000** (~7 % zapasu), `numberOfRuns`
      3 → **5** w OBU configach. **CELOWO nie ruszono `total`, `perf`,
      `LCP` ani `script`** — zapas na nich pracuje na treść klienta
      (okładki realizacji z R2 na „/") i na wariancję runnera; bramka
      padająca od zdjęć wgranych w panelu to scenariusz, przed którym
      ostrzega `testing.md`.
    - **NOWY ZNANY FLAKE: testy wideo są JEDYNYMI w e2e, które zależą od
      zewnętrznego CDN-a.** Pierwszy przebieg CI na `main` po merge'u
      (run 33258429686) dał `e2e` 1 failed / 673 passed:
      `work-index.spec.ts:553` i `:642` na `webkit-iphone-se`
      i `-14` czekały 15 s na klasę `is-playing`, a slajd stał na
      `is-loading` — czyli film z R2 nie ruszył. To NIE jest regresja
      Etapu 6: ten sam kod dał 676 passed 40 minut wcześniej na gałęzi
      (run 33256736588) i lokalnie, a żadna zmiana tej sesji nie dotyka
      mechanizmu work ani R2. `pnpm test:e2e` buduje treść PRODUKCYJNĄ,
      więc film pobiera się z `media.pracownia-eha.pl` — dokładnie ta
      klasa, przed którą ostrzega `testing.md` („zewnętrzna sieć =
      flaky").
      **Rerun padł DRUGI raz** (2 failed / 1 flaky / 673 passed), ale
      NASTĘPNY przebieg (PR #22, run 33260984385) przeszedł CZYSTO —
      675 passed, zero flaky, na tym samym kodzie testu. Bilans: trzy
      porażki w dwóch przebiegach, potem czysty. To jest klasyczny test
      przerywany, nie awaria — i dlatego „przepuszczę rerun i zobaczę"
      jest tu ZŁĄ strategią: raz wygra, raz nie. Diagnoza WYKLUCZYŁA produkcję: R2
      odpowiada z TTFB 60 ms, a plik JEST `faststart` — `moov` na
      offsecie 32, przed `mdat` (sprawdzone parserem atomów na pierwszych
      4 MB), więc u użytkownika odtwarzanie rusza po ~36 KB, a nie po
      pobraniu całych 13,4 MB. Wąskim gardłem jest CI: cztery workery
      i zimny brzeg CDN-u.
      **PRÓBA WŁAŚCIWEJ NAPRAWY — ODRZUCONA, i to jest wiedza do
      zapamiętania**: podstawienie `page.route` + własny 2,4 KB H.264
      (baseline, faststart) wywróciło INNĄ asercję tego samego testu —
      przy pliku w PEŁNI zbuforowanym symulowane `waiting` natychmiast
      wraca do `playing`, więc kontrakt „stany są rozłączne" traci sens.
      **Ten test POTRZEBUJE dużego, CZĘŚCIOWO zbuforowanego materiału** —
      stub go unieważnia.
      **SAM WIĘKSZY BUDŻET TEŻ NIE WYSTARCZYŁ** — i to jest rozstrzygający
      dowód. Przy `test.slow()` (30 → 90 s) i asercjach 40 s
      (run 33262279754) raport pokazał sekwencję klas: `lb-slide`
      (5 sond) → `is-loading` (36 sond) → **`lb-slide` z powrotem**
      (42 sondy). Powrót do podpowiedzi zachodzi WYŁĄCZNIE na
      `pause`/`error`/`abort`, czyli pobieranie 13,4 MB zostało
      PRZERWANE, a nie było wolne. Żaden limit czasu tego nie naprawi —
      diagnoza „za krótki timeout" była BŁĘDNA.
      **Rozwiązanie: BRAMKA `CHECK_REMOTE_MEDIA`** na describe, wzorem
      `media-r2.test.ts` — te dwa testy nie biegają ani na ścieżce PR,
      ani na `main` (żaden workflow nie ustawia zmiennej), tylko
      świadomie: `CHECK_REMOTE_MEDIA=1 pnpm test:e2e` oraz
      w `/release-check`, gdzie dopisano dla nich osobną komendę.
      Zweryfikowane: bez zmiennej **12 skipped**, z nią **12 passed**.
      Większy budżet ZOSTAJE, bo pomaga przy przebiegu lokalnym, ale
      rozstrzyga bramka.
      ⚠️ **Koszt tej decyzji jest realny**: wskaźnik ładowania wideo nie
      ma już pokrycia w CI. Świadomy wybór — test padający co drugi raz
      uczy ignorowania czerwonego CI, a to gorsze niż brak testu.
      `/release-check` jest jedynym miejscem, gdzie ten kontrakt biega.
    - **DWIE PUŁAPKI WERYFIKACYJNE, które kosztowały czas w tej sesji:**
      (1) **na Cloudflare Pages „HTTP 200" niczego nie dowodzi** —
      zmyślona nazwa `nie-ma-takiego-pliku-xyz.woff2` też zwraca 200,
      z 73 442 bajtami `index.html`; rozstrzyga `content-type` i rozmiar,
      a najlepiej to, co realnie ładuje przeglądarka. Przy okazji: stare,
      zahaszowane pliki fontów z poprzednich wdrożeń DALEJ odpowiadają
      200 (Pages trzyma assety poprzednich deploymentów) — nic ich nie
      referencjonuje, przeglądarka pobiera 12 właściwych plików;
      (2) **`grep -c` liczy LINIE, nie wystąpienia** — sitemapa
      w jednej linii dała „1 URL" zamiast 8, a regex `[a-z0-9.-]` na
      nazwach plików Vite nie trafiał, bo hash zawiera WIELKIE litery
      i podkreślenie (`D-uohVev`, `KM6_XOKs`). Obie pomyłki wyglądały
      jak awaria wdrożenia i nią nie były.
  - UWAGI dla Etapu 7: konto CMS `pracownia-eha-cms` — włączyć 2FA na
    telefonie klienta; **przekazanie konta Resend** (hasło + Setup Key
    MFA u Mateusza); backupy (Część D instrukcji); domknąć trzy
    świadomie odłożone sprawy: (a) kolizja plakietki z `×` w podglądzie
    pełnoekranowym desktop (`right: 64px`), (b) cięższy wariant znaku
    dla faviconu przy dpr 1, (c) ratchet budżetów LHCI po zielonym CI
    (font count 8 → 12, nowy font size ≤ 230 000, numberOfRuns 3 → 5).

- **Poprawki klienta (Etap 7 wstrzymany) — WYKONANE** (2026-09-01, branch
  `fix/poprawki-klienta`). Klient przejrzał produkcję i odesłał uwagi:
  usunięcie 29 eyebrows z całego serwisu + 18 poprawek treści na
  6 trasach. ZERO nowych mechanik; dwa punkty unieważniają wcześniejsze
  zapisy, a jeden odsłonił kruchość sondy z Etapu 4.5.
  - **1. Eyebrows (mono-kickery nad h1/h2) — USUNIĘTE z 7 tras.**
    Lista klienta miała 28 pozycji; **`ŚWIADOME GRANICE` na
    kompetencjach dopisał Mateusz** po tym, jak diagnoza pokazała, że
    jest to strukturalnie ten sam gatunek (`<p class="kmp-kick"
data-rev>` w `.kmp-sec-head-in`) co sześć wymienionych, tylko
    przeoczony. Razem **29**: `/` ×6 (`HomeSectionHead`),
    `/ekipa-eha/` ×3, `/kompetencje-i-technologie/` ×7, `/tradycja-i-
ekologia/` ×4, `/realizacje/` ×1, `/obsluga-budowy/` ×3,
    `/kontakt/` ×5. Każdy występował DOKŁADNIE RAZ (główki sekcji są
    wspólne dla obu progów — duplikacje dOnly/mOnly dotyczą akapitów
    i kadrów), więc to jedno usunięcie na pozycję. - **ZOSTAJĄ świadomie** (inny gatunek, nie nagłówki sekcji):
    `ZAKRES PRAC CIESIELSKICH` ×2, `ZAKRES PRAC MURARSKICH` ×2,
    `TWORZYMY I ODTWARZAMY` ×2 (etykiety nad listami/kartami),
    `NASZ MODEL DZIAŁANIA JEST PROSTY` (`.s3-kick` nad cytatem),
    `UKŁAD WARSTW OTWARTYCH DYFUZYJNIE` (opis diagramu),
    `BEZKOMPROMISOWO · RELOKACJA BUDYNKÓW` (badge na zdjęciu),
    podpis marki hero `PRACOWNIA EH/A / REMONTY DOMÓW Z HISTORIĄ`
    (obsługa + tradycja) oraz WSZYSTKIE `pp-kick` na polityce
    (klient nie tknął tej trasy). - **DWIE PUŁAPKI STRUKTURALNE — pusty wiersz gridu NIE zabiera ze
    sobą swojego `row-gap`.** Reszta kickerów siedziała w kolumnach
    flex z `gap` (usunięcie czyste), ale dwa były elementami gridu
    z nazwanym obszarem: `/obsluga-budowy/` sekcja 05 desktop
    (`grid-template-areas: "kick kick" / "h2 h2" / "rule rule" /
"p1 p2"`, `row-gap: clamp(16px,1.6vw,26px)`) i `/kontakt/` hero
    desktop (`"kick lead" / "title lead"`, `gap: clamp(14px,1.3vw,
21px)`). Samo skasowanie `<p>` zostawiłoby w obu martwy odstęp.
    Lekarstwo = wycięcie wiersza z `grid-template-areas` i reguły
    `grid-area`. Zmierzone po zmianie: obsługa `.s3-txt` ma 3 wiersze
    (`51,08 / 12,52 / 137,44 px`) i **0,0 px** nad h2; kontakt
    `.kt-hero-in` ma JEDEN wiersz `"title lead"` (23 px nad h1 to
    `align-items: end`, czyli h1 dosuwany do dołu wiersza wyznaczonego
    przez lead — nie martwy gap). - Miejsca z `display: contents` na kompetencjach (`.cies-head`,
    `.skl-head`, `.inst-head`) sprawdzone osobno: rozpuszczają się do
    kolumn **flex**, nie do gridu z auto-placementem, więc usunięcie
    jednego dziecka nic nie przesuwa w bok. Na tej trasie nie ma ani
    jednego `grid-template-areas`. - **Przesunięcie zmierzone: 27,0 px na sekcję** (15 px eyebrow +
    12 px `gap`), identycznie na `webkit-iphone-se`, `-14`
    i `chromium-pixel-5` — i **h2 wchodzi DOKŁADNIE w miejsce
    eyebrowa** (Δ < 0,6 px). To jest istotne, bo od tego zależy
    kontrakt rycin hero (niżej). - Martwe reguły CSS usunięte razem z elementami: `.home .s-eyebrow`,
    `.eka-kick` ×2, `.wk-kick` ×2, `.obs-kick` ×3, `.kt-kick` ×5 +
    `.kt-hero-kick` ×2, `.gran-head .kmp-kick`. **ZOSTAJĄ** `.kmp-kick`
    (6 użyć) i `.trd-kick` (3 użycia) — mają jeszcze konsumentów.
    Propy `num`/`label` wypadły z `HomeSectionHead` i z 6 wywołań
    (komponent jest odtąd TRÓJKĄ nagłówkową, nie czwórką). - **Kaskada `data-rev-d` przenumerowana** wszędzie tam, gdzie
    kicker był elementem bez opóźnienia: h2 dostaje `data-rev` bez
    `-d`, kolejne elementy schodzą o jeden szczebel. Bez tego reveal
    startowałby od 0,09 s zamiast od zera. **Drabiny opóźnień
    w CSS (`="1"`/`="2"`/`="3"`) zostawione nietknięte** — to skala,
    nie kontrakt konkretnego elementu; skasowanie nieużywanego
    szczebla wywróciłoby po cichu przyszły dopisany akapit. - **SZEŚĆ sond e2e siedziało na kasowanym kickerze** (żaden test
    nie asertował ich TREŚCI — sprawdzone dla wszystkich 29 ciągów;
    trafienia były wyłącznie w komentarzach). Przepięte na pierwszy
    `[data-rev]` sekcji, czyli h2: `home.spec` (`.ob-head`),
    `ekipa.spec`, `kompetencje.spec` (`.gran-head`), `obsluga.spec`,
    `tradycja.spec`, `kontakt.spec`. - **Kontrakt rycin hero z poprzedniej sesji PRZEŻYŁ bez dostrajania.**
    `home.spec.ts` „ryciny hero nie nachodzą na kicker zajawki 01"
    mierzył zapas względem `.ek .s-eyebrow` (poprawka pkt 6 z sesji
    przed Etapem 6: `.ek-txt` padding-top 74 → 106 px). Ponieważ h2
    wchodzi w miejsce eyebrowa co do 0,6 px, zapas się NIE zmienił —
    sonda tylko przepięta na `.ek .s-title`. Zmierzony najgorszy
    przypadek przez cały przejazd scrolla: `.hr-m2` **14,3–16,1 px**,
    `.hr-m3` **37,0–38,9 px** na trzech profilach mobilnych.
    ⚠️ Te liczby NIE są porównywalne z zapisanymi w poprzedniej sesji
    (8–11 / 31–34 px) — inna sonda i inne osiadanie parallaxu.
    Rozstrzyga DELTA mierzona na tej samej stronie, nie wartości
    bezwzględne z dwóch różnych narzędzi.
  - **2. Osiemnaście poprawek treści** (numeracja klienta). `/`:
    (1) „do sieci słupowo-ryglowych" → „do konstrukcji…" w podpisie
    Łukasza; (2) skasowane „Zdjęcia są z placu, nie z katalogu.";
    (3) akapit kompetencji („spinamy" → „murujemy", „Bierzemy też to,
    czego inni nie chcą" → „Lubimy też wyzwania — pasjonuje nas
    murowanie sklepień i kopuł"); (4) obsługa — „Bierzemy to na siebie."
    → „Zajmujemy się tym wszystkim kompleksowo.", nowy cytat
    („My koordynujemy całą logistykę…"), etykieta `ZAKRES PROWADZENIA
INWESTYCJI` i podpisy kroków `.ob-s` skasowane w OBU drzewach;
    (5) akapit tradycji przepisany + skasowany cytat „Najbardziej
    ekologiczny dom…" (razem ze stałą `QUOTE` i regułami `.td-quote`);
    (6) akapit kontaktu + JEDEN KRÓJ w karcie „ZADZWOŃ".
    `/kontakt/`: (7) skasowany lead formularza; (8) „przywracamy
    statykę" → „przywracamy życie"; **+ link „ZOBACZ OBSZAR NA MAPIE"
    usunięty CAŁKOWICIE** (razem ze stałą `MAP_URL` i regułami
    `.kt-map`). `/obsluga-budowy/`: (9) `MOTTO` „Twój święty spokój." →
    „Twój spokój."; (10) „nazbyt" wypadło, „placu boju" → „placu
    budowy"; (11) nowy akapit CTA, `<em>` przeniesione z „ratowania
    historycznej cegły" na „substancji zabytkowej". `/ekipa-eha/`:
    (12) biogram Maćka + akapit o ciesielstwie tradycyjnym; (13) opis
    karty FACHWERK; (14) „Ustrój słupowo-ryglowy" → „Konstrukcja
    słupowo-ryglowa"; (15) „dawną statykę i duszę" → „duszę" (w OBU
    kopiach dOnly/mOnly). `/kompetencje-i-technologie/`: (16) karta
    WIĘŹBY DACHOWE; (17) zdanie o obliczeniach cieplno-wilgotnościowych.
    `/tradycja-i-ekologia/`: (18) „ustroje przysłupowe" → „konstrukcje". - **Wszystkie teksty powtarzane zmieniane W STAŁEJ**, nie
    w wystąpieniach (`MOTTO`, `QUOTE`, `STEPS`, `CIES_CARDS`,
    `TRW_P`) — kopie dOnly/mOnly nie mogą się rozjechać. Weryfikacja
    na `dist` z normalizacją białych znaków: 13 ciągów „ma być 0" =
    0, 17 ciągów „ma być >0" = obecne (dublety 2× wyłącznie tam,
    gdzie duplikacja jest zamierzona). - **CZTERY ŚWIADOME ODSTĘPSTWA od dosłownego zapisu klienta**
    (drobne, ale zapisane, żeby nikt ich nie „naprawiał" wstecz):
    (a) pkt 3 — przywrócona kropka na końcu akapitu i dywiz `-`
    zamieniony na pauzę `—` (reszta akapitu i całego serwisu używa
    pauzy); (b) pkt 14 — „Konstrukcja słupowo**-**ryglowa"
    z DYWIZEM, bo klient sam użył go w pkt 1, a bez niego jedna
    trasa pisałaby to inaczej niż wszystkie pozostałe; (c) pkt 11 —
    przecinek przed „oraz" ZOSTAWIONY dosłownie (to interpunkcyjny
    błąd, ale tekst jest klienta — do jego decyzji); (d) pkt 6 —
    zmieniona WYŁĄCZNIE `font-family`, zgodnie z żądaniem; wagi,
    rozmiary, tracking, wersaliki i kolory nietknięte.
  - **Rytm osi kroków zachowany „tak, jakby małe litery były"**
    (wyraźne życzenie klienta w pkt 4). Podpis `.ob-s` znikł, ale
    `.ob-body` rezerwuje dokładnie jego wysokość:
    `padding-bottom: calc(clamp(18px,2.5vw,26px) + 3px +
clamp(11.5px,1.6vw,13px) * 1.5)` — czyli dawny `padding` + dawny
    `gap` + interlinia podpisu, tą SAMĄ formułą, więc rezerwa jedzie
    za viewportem identycznie jak jechał tekst. Zmierzone przed i po,
    na trzech profilach mobilnych: **kropka→kropka 62,61 px w obu
    stanach** (bez zmian). Regułę zeruje istniejące
    `.ob-step:last-child .ob-body` — ostatni krok nie ma następnika,
    więc oś nie kończy się pustym pasem; pas skrócił się o **51,25 px**,
    czyli dokładnie o etykietę (16 px padding + wiersz) i podpis
    ostatniego kroku (3 + 17,25 px).
  - **Karta „ZADZWOŃ" na `/` w jednym kroju** (pkt 6): `.kt-call-label`,
    `.kt-phones b` i `.kt-panel a[data-tel] b` oraz `.kt-hours`
    przestawione z `var(--font-mono)` na `var(--font-serif)`; numery
    i mail już tam były. **ZERO kosztu w fontach** — Garamond jest
    ZMIENNY z zakresem `font-weight: 400 800`, więc wagi 500 i 600
    obsługuje ten sam plik, który strona i tak ładuje pod h1/h2
    (potwierdzone: 12 `@font-face` w arkuszu `/`, bez zmian).
    Zweryfikowane w przeglądarce na obu progach: cały blok raportuje
    `"EB Garamond Variable"` przy nietkniętych wagach 600/600/500/500
    i trackingu. `.kt-area` („DOLNY ŚLĄSK") ZOSTAJE monospaced —
    klient go nie wymienił.
    ⚠️ Bliźniaczy blok na `/kontakt/` (`.kt-call-hd` „ZADZWOŃ DO NAS")
    dalej jest monospaced — poprawka była zaadresowana do zajawki 06.
  - **LEKCJA (nowa): sonda D-U1 mierzyła ZAOKRĄGLENIA, nie geometrię.**
    Po usunięciu kickerów `obsluga.spec.ts` „kadry [data-plx] mają
    zapas wysokości większy niż ruch parallaxu" zaczął padać na
    `webkit-iphone-se` — **czerwony także w IZOLACJI, więc z definicji
    nie flake**. Przyczyna nie leżała w układzie: zapas robi CSS-owe
    `height: 118%`, więc jest spełniony z konstrukcji, ale test
    porównywał `offsetHeight`, a ten zaokrągla kadr i obraz
    NIEZALEŻNIE i w PRZECIWNE strony — kadr 241,594 → **242** (w górę),
    obraz 285,078 → **285** (w dół) — przez co próg
    `round(242 × 1,18) = 286` wypadał o 1 px NAD realną geometrią.
    Prawdziwy niedobór: **0,0029 px**, czyli resztka
    zmiennoprzecinkowa. Sonda przechodziła wcześniej z zapasem
    **DOKŁADNIE 0 px** (`round(267 × 1,18) = 315`, obraz 315), więc
    wywracała ją dowolna zmiana wysokości sekcji — a na mobile kadr
    dzieli komórkę gridu z nagłówkiem i BIERZE JEGO WYSOKOŚĆ
    (`analiza-obsluga`: „bez zgadywania pikseli"), więc kicker
    ciągnął ją za sobą. Naprawa: pomiar przez
    `getBoundingClientRect()` + `SUBPIXEL_TOL_PX = 0.5`. Realne
    naruszenie D-U1 (brak `max-width: none`, zły `height`) to
    DZIESIĄTKI pikseli, więc tolerancja go nie przepuści. Sonda jest
    w projekcie JEDNA (tylko `obsluga.spec.ts`).
    **Wniosek do reużycia: kontrakt geometryczny nie może stać na
    `offsetHeight` — dwie niezależnie zaokrąglone liczby całkowite
    potrafią rozjechać się o 1 px w złą stronę i zamienić kontrakt
    w loterię wysokości sekcji.**
  - Bramki 2026-09-01: format:check / lint / typecheck (0 errors) /
    unit **91 passed** (w tym strażnik subsetów fontów — żaden nowy
    tekst nie wprowadził znaku `latin-ext` spoza polskiego zakresu) /
    build / e2e **664 passed, 0 failed** (542 skipped). Jedyna
    poprawka kontraktu treści: `obsluga.spec.ts` asertował motto
    „Twój święty spokój." (pkt 9).
  - \*\*ZASIĘG BASELINE'ÓW: 80 zrzutów na platformę — 73 czerwone
    - 7 „zielonych, ale nieaktualnych"\*_ (zmierzone, nie oszacowane;
      126 zrzutów w zestawie, `polityka-_` NIETKNIĘTE).
    * Czerwone wg trasy: `index-full` ×6, `ekipa-full` ×6 +
      `-full-open` ×3, `kompetencje-full` ×6 + `-full-open` ×3 +
      `-top` ×3 desktop, `tradycja-full` ×6 + `-full-open` ×3,
      `kontakt-full` ×6 + `-top` ×6, `obsluga-full` ×6 + `-top` ×6,
      `work-index-top`/`-full` ×3 mobile każdy, `chrome-dropdown` ×3,
      `chrome-sheet` ×3, `chrome-sheet-akordeon` ×1.
    * **Pomiar „zielone ≠ aktualne" przez zbicie progu do zera**
      (`maxDiffPixelRatio: 0` + `maxDiffPixels: 0` w
      `playwright.config.ts` na JEDEN przebieg, plik przywrócony,
      `git diff` czysty; żaden baseline nie został przy tym ruszony)
      wyłuskał **7 sztuk pod progiem**: `work-index-top` i
      `work-index-full` na TRZECH profilach desktopowych (356 / 396 /
      393 px) oraz `chrome-sheet-akordeon` na `webkit-iphone-14`
      (10 px). To są glify skasowanego kickera `REALIZACJE`, a
      globalny próg 0.0005 przy 1920×1080 daje 1036 px zapasu — czyli
      podręcznikowy przypadek z `testing.md`. **Baseline pokazywałby
      napis, którego na stronie już nie ma.**
    * Wykonane w DWÓCH przebiegach workflow (`spec` przyjmuje kilka
      ścieżek naraz, ale przebiegi MUSZĄ iść sekwencyjnie — oba robią
      `git push` na tę samą gałąź): `mode=changed` dla sześciu specy
      (index/ekipa/kompetencje/kontakt/obsluga/tradycja) i `mode=all`
      dla `work-index` + `chrome`; darwin tą samą parą komend lokalnie.
      Po komplecie **126 passed, 0 failed**, a przebieg weryfikacyjny
      nie ruszył ani jednego baseline'u (kontrola sum kontrolnych).
    * ZERO nierozpoznanych intruzów w rozumieniu regresji: wszystkie
      czerwone leżą na trasach dotkniętych zmianą, a znany intruz
      `ekipa-top` SE się NIE zapalił.
  - **LEKCJA: `mode=all` SPŁACA DŁUG POPRZEDNIEJ SESJI — i to wygląda
    jak intruzi.** Oba przebiegi ruszyły PONAD listę 80: linux 7 plików,
    darwin 6. Sześć wspólnych (`work-detail-open` ×4 profile,
    `work-detail-video` 1920, `chrome-sheet-akordeon` SE) to NIE był
    szum. Oględziny wycinka pokazały wprost: na STARYM baselinie
    `REALIZACJE` w pasku NIE MA PODKREŚLENIA, na nowym MA — czyli to
    wskaźnik bieżącej strony z sesji poprzedzającej Etap 6 (pkt 4),
    którego baseline'y zostały wtedy świadomie nieprzepisane, bo
    różnica siedziała pod progiem. Zapis z tamtej sesji ostrzegał
    dokładnie o tym („diff pokaże sumę starej i nowej różnicy").
    Diffy siedzą w JEDNYM miejscu — w pasie strony widocznym przez
    zasłonę nakładki (mobile: ciągłe pasmo `y 0–71`, czyli dokładnie
    `--hdr-h` = 72 px; desktop: pasma `y 27–42`, `49–55`, `173–186`) —
    a `work-detail-open` i `work-detail-video` na 1920 dały IDENTYCZNY
    diff (2428 px / 37 wierszy na linuksie), co dla szumu jest
    niemożliwe. **Rozstrzygnął pomiar na DWÓCH systemach**: darwin
    oddał te same liczby w granicach 0,5 % (2417 vs 2428 px,
    14 724 vs 14 678 px, te same pasma). Szum rastra nie powtarza się
    między OS-ami — treść tak. Sześć plików ZOSTAJE, bo przywrócenie
    ich cofnęłoby baseline do stanu, którego na produkcji nie ma.
  - **PRÓG `index-full` 0.006 → 0.008** (decyzja Mateusza; stała
    `FULLPAGE_MAX_DIFF_RATIO` w `tests/visual/index.spec.ts`, globalny
    0.0005 NIETKNIĘTY). Pierwsze CI z kompletem baseline'ów dało
    **1 failed / 125 passed**: `index-full` na `webkit-iphone-14`,
    **15 604 px = 0.00622** przy limicie 15 055 — przekroczenie o 549 px
    (3,6 %). `quality`, `lighthouse` i `test:e2e` zielone. - Rozpoznanie z artefaktu CI (`gh run download … -n
playwright-report`; nazwa pliku PNG w `data/` to jego własna suma
    sha1, więc `expected` poznaje się po zgodności z zacommitowanym
    baselinem): surowa różnica **158 521 px w DWÓCH zwartych pasmach**
    — `y 3699–3956` (258 wierszy) i `y 4574–4781` (208 wierszy).
    Oględziny obu wycinków: tekst, kropki osi kroków i mono-podpisy
    stoją PIKSEL W PIKSEL, przesuwa się WYŁĄCZNIE zdjęcie w tle. - **SUFIT KLASY POLICZONY — to jest nowa liczba w projekcie.** `/`
    ma na mobile **dokładnie DWA** kadry `[data-plx]`, o wysokości
    **258 i 209 px**, czyli te same 258 i 208 wierszy, które widać
    w diffie (dopasowanie co do wiersza = mechanizm potwierdzony bez
    wątpliwości). Razem 467 px na 6434 px dokumentu = **7,3 % strony**;
    pozostałe 92,7 % to tekst zablokowany co do piksela. Ta klasa
    awarii NIE MOŻE więc przekroczyć **ratio 0.0726 surowo**, a że
    Playwright liczy PERCEPCYJNIE (~10× łagodniej — zmierzone: surowe
    0.0632 → zgłoszone 0.00622), **sufit percepcyjny ≈ 0.0071**.
    Próg 0.008 leży POWYŻEJ sufitu, więc pokrywa całą klasę, a do
    realnej regresji layoutu na `/` (0.10–0.27 — zmierzone w TEJ
    sesji na tym samym zrzucie) zostaje **12–34× zapasu**.
    To pierwszy ratchet tego zrzutu oparty na policzonym suficie,
    a nie na szacunku „3–8× zapasu". - Wyzwalaczem było skrócenie pasa zajawki 04 o 51,25 px (pkt 4
    klienta) — kadr siedzi w innym miejscu dokumentu, więc punkt
    osiadania parallaxu przesunął się bliżej granicy. Rerun ODRZUCONY
    jako strategia: mechanizm zależy od obciążenia runnera, więc raz
    wygra, raz nie, i wróci przy następnym PR-ze dotykającym `/`.
  - **Przesłanka odkładająca lekarstwo strukturalne PRZESTAŁA
    OBOWIĄZYWAĆ.** Zapis z Etapu 5 mówił, że zamrożenie transformów
    `[data-plx]` przed zrzutem fullPage w `revealSweep` „unieważniłoby
    baseline'y wszystkich widoków z kadrami". Zmierzone w tej sesji:
    jedyne zrzuty `*-full*` POZA regenerowaną osiemdziesiątką to
    `polityka-full` (**zero `[data-plx]`** — pilnuje tego kontrakt e2e)
    i `work-detail-fullscreen` (zrzut lightboxa, nie strony). Czyli fix
    unieważnia dziś wyłącznie baseline'y, które i tak przepisujemy —
    jest **prawie darmowy pierwszy raz od Etapu 5**. Świadomie NIE
    wchodzi do tego PR-a (mieszanie zmiany infrastruktury testowej
    z poprawkami treści klienta zaciera, co co zepsuło) — **osobny PR
    zaraz po merge'u**.
  - **JEDEN prawdziwy intruz, przywrócony**: `firefox-desktop/chrome-bar`
    na linuksie — **14 px w polu 6×10 px, `maxΔ 19`, jeden profil
    z sześciu**, a na darwinie ten sam plik NIE zmienił się wcale.
    Wycinki starej i nowej wersji są dla oka nierozróżnialne
    (podkreślenie jest w OBU — `chrome-bar` dostał je już w poprzedniej
    sesji). To rasteryzacja krawędzi glifu. Przywrócony przez
    `git checkout <sha-przed-botem> -- <plik>`, zweryfikowany `cmp`
    bajt w bajt.
    **Metoda do reużycia przy pliku ruszonym PONAD listę: nie zgaduj —
    (1) zmierz diff pikselowy blobów git (liczba, `maxΔ`, pasma `y`),
    (2) obejrzyj wycinek regionu różnicy, (3) sprawdź, czy liczba
    powtarza się na drugiej platformie.** Sama gęstość ani sam rozmiar
    diffu NIE rozstrzygają.

- **Błąd galerii w detalu realizacji — NAPRAWIONY** (2026-09-01, branch
  `fix/gest-szuflady-na-desktopie`; zgłoszenia klienta i Mateusza).
  Objaw: na desktopie ZDARZA SIĘ, że po otwarciu realizacji strzałki
  przeglądania kadrów „przestają działać" — klika się i nic. ZERO nowych
  mechanik; naprawa to **CZWARTE świadome odstępstwo** od „mechanizm work
  1:1" (po klawiaturze ←/→ z E7, `boolean` z `openWorkDetail` i wskaźniku
  ładowania wideo), addytywne: dochodzi jedna funkcja synchronizująca
  atrybut, przepływ otwierania/klonowania/nawigacji NIETKNIĘTY.
  - **PRZYCZYNA — gest SZUFLADY uzbrojony na desktopowym MODALU.**
    `#work-detail` niesie w SSR `data-overlay-kind="sheet"` i **nikt tego
    nie przestawiał na desktopie**, choć wariant ≥1024 px jest
    wyśrodkowanym modalem. `startDrag()` w `overlay.ts` uzbraja
    drag-to-dismiss przy KAŻDYM `pointerdown` w panelu (mysz, bo dotyk
    idzie ścieżką `touch*`), o ile `kind === "sheet"` i obszar pod
    kursorem jest przewinięty na górę. Na desktopie galeria siedzi
    w `.dt` (nie w `[data-overlay-scroll]`), więc `scroller = panelOf()`
    ma `scrollTop === 0` ZAWSZE ⇒ gest uzbraja się na strzałkach kadrów
    zawsze. Po `DRAG_SLOP_PX = 8` px ruchu w dół `moveDrag` ustawia
    panelowi inline'owy `transform: translateY(dy)`, który **KASUJE
    klasowe `translate(-50%, -50%)`**.
  - **POMIAR (chromium, okno 1440×900, panel 1260×774):** przy `dy = 9`
    panel skacze z `90,63` na `223,145`, przy `dy = 14` na `720,455`
    — czyli o pół swojego rozmiaru w dół i w prawo; strzałka „następny
    kadr" wędruje z `732,763` na **`1362,1161`, czyli POZA EKRAN**.
    Puszczenie myszy woła `finishDrag`, który przywraca panel na
    `90,63` i czyści style — więc **jedynym śladem jest ZGUBIONY KLIK**
    (licznik stoi na `01 / 03`). Próg zmierzony na trzech silnikach
    identycznie: **klik ginie od ~9 px dryfu w dół** między wciśnięciem
    a puszczeniem (przy ≥ 96 px albo „flicku" `vy > 0,55 px/ms` modal
    dodatkowo się ZAMYKA). To jest zwykły niedokładny klik gładzikiem —
    stąd „zdarza się".
  - **Zasięg objawu jest szerszy niż zgłoszenie**: gest przechwytuje
    KAŻDE wciśnięcie w panelu `.dt` — strzałki kadrów, klik w kadr
    (otwarcie podglądu), CTA `dt-ask`, a także **zaznaczanie tekstu myszą
    w opisie realizacji** (zaznaczanie w dół przeciągało modal zamiast
    zaznaczać). Bezpieczne były: `[data-overlay-close]` i
    `[data-overlay-nodrag]` (wyjątki w `startDrag`) oraz projnav, który
    leży POZA `[data-overlay-panel]`.
  - **NAPRAWA**: `syncOverlayKind()` w `open-detail.ts` — moduł będący
    właścicielem dualizmu modal ↔ sheet trzyma `data-overlay-kind`
    zgodny z REALNYM wariantem (`"modal"` gdy `desktopMQ.matches`,
    inaczej `"sheet"`); wołane w `bindChrome()` i w istniejącym
    handlerze `desktopMQ` change. `overlay.ts` **NIETKNIĘTY** — jest
    generyczny i nie zna progu widoku, robi dokładnie to, co mu kazano.
    SSR zostaje przy `"sheet"`: bez JS nakładki nie ma w ogóle.
    Po zmianie te same pomiary: dryf 9/20/60 px → klik dociera,
    panel stoi nieruchomo, `dy = 60` już nie zamyka modala (chromium,
    webkit, firefox).
  - **HARTOWANIE przy okazji (znalezione sondą, NIE dowiedzione jako
    droga użytkownika)**: `.dt-gal` na desktopie miał `overflow: hidden`,
    czyli był KONTENEREM SCROLLA, a slajdy toru wystają poza kadr. Jedno
    programowe przewinięcie (`scrollIntoView` przy fokusie / szukajka —
    u mnie wywołał je Playwright przed klikiem w slajd poza kadrem)
    ustawiło `.dt-gal scrollLeft = 718 px` i **na stałe** wypchnęło pasek
    galerii z panelu: `.dt-galbar` z `90,741` na `-628,741`, strzałka
    z `732,763` na `14,763` (potwierdzone: `getComputedStyle` toru
    pokazywał transform TOŻSAMOŚCIOWY, a `getBoundingClientRect` −628 —
    czyli scroll, nie transform). Stan przeżywał zamknięcie podglądu
    i uspokojenie; kasowało go dopiero zamknięcie detalu (`mount`
    tworzy świeżą galerię). Lekarstwo: `overflow: clip` (+ `hidden` jako
    fallback) — klip identyczny, kontenera scrolla nie ma. To ta sama
    lekcja co przy `CollapsibleText` w 4.4 cz. 1 pkt 5.
  - **Czego NIE potwierdziłem**: „naprawiło dopiero odświeżenie strony"
    (relacja Mateusza). Zmierzony mechanizm jest PER GEST — po
    nieudanym kliknięciu stan modułu i style panelu wracają do czystych,
    a kolejny czysty klik działa (sprawdzone: 3 przechwycone gesty pod
    rząd, potem klik = działa, na trzech silnikach). Reload nie jest
    więc potrzebny; najprawdopodobniejsze wyjaśnienie relacji jest takie,
    że kolejne próby „mocniejszego kliknięcia" tym bardziej dryfowały,
    a po przeładowaniu klik padł czysto. **Do potwierdzenia u Mateusza:**
    gładzik czy mysz, i czy zamknięcie + ponowne otwarcie modala
    pomagało (jeśli TAK — to ten błąd; jeśli NIE pomagało, a pomagał
    tylko reload — zostaje coś jeszcze).
  - **ŚLEDZTWO — co WYKLUCZONO i na jakiej podstawie** (żeby nikt nie
    szedł tymi drogami drugi raz):
    - _„Klonowanie z `<template>` zrywa bindowanie strzałek"_ — NIE:
      strzałki kadrów nie mają listenerów elementowych, obsługuje je
      delegacja na `document` (`open-detail.ts`, gałęzie `data-prevshot`
      / `data-nextshot`).
    - _„`disabled` zostaje z poprzedniego projektu"_ — NIEMOŻLIWE:
      `mount()` klonuje `<template>` (`cloneNode`), więc przyciski są
      za każdym razem NOWE, bez atrybutu; „obie strzałki disabled"
      wymagałoby galerii jednokadrowej.
    - _„Stan modułu się zakleszcza" (`lbOpen`, `exiting`, `swapSeq`)_ —
      NIE ZNALEZIONO ścieżki ani statycznie, ani fuzzerem z CZTEREMA
      czarnymi skrzynkami po uspokojeniu (klik w strzałkę / klawiatura
      ←/→ — łapie zablokowane `lbOpen` / projnav — łapie zablokowane
      `exiting` / Esc zamyka detal — łapie połknięty Esc): 18 przebiegów
      chromium + 14 webkit + 14 firefox × 14–16 losowych akcji, zero
      trafień.
    - _„Zduplikowana galeria w panelu, `q()` trafia w martwą"_ — NIE:
      sonda liczyła `[data-gal]` / `[data-track]` po każdej akcji,
      zawsze 1.
    - _„Przecieka `transform`/`transition` panelu po przerwanym
      przejeździe projnav"_ — NIE: `finish()` w `overlay.ts` czyści
      `p.style.transform` i `p.style.transition` przy każdym zamknięciu.
  - **Testy: DWA nowe kontrakty w `work-index.spec.ts`** (para).
    Desktop: „niedokładny klik (dryf myszy w dół) nie ginie na geście
    szuflady" — sprawdza `data-overlay-kind="modal"`, a potem odtwarza
    NIEDOKŁADNY klik (`mouse.down` → 4 ruchy po 6 px w dół → `mouse.up`)
    i żąda, żeby licznik kadru drgnął. **Panel mierzony W TRAKCIE gestu**
    (inline `transform` + `x` rectu między ruchami myszy) — kontrakt
    brzmi „gest w ogóle się nie uzbraja", a nie „panel zdążył wrócić";
    to świadomie NIE jest wyścig z animacją (lekcja o kruchym teście
    z sesji przed Etapem 6). Mobile: „wariant mobilny zostaje szufladą"
    — strażnik, żeby ta poprawka nie zabiła drag-to-dismiss (samą
    mechanikę gestu pilnują istniejące testy CDP).
  - **ZASIĘG BASELINE'ÓW: ZERO — ZMIERZONE, nie założone.** Przebieg
    całego zestawu wizualnego z progiem zbitym do zera
    (`maxDiffPixelRatio: 0` + `maxDiffPixels: 0` w `playwright.config.ts`
    na JEDEN przebieg, plik przywrócony, `git diff` czysty) dał
    **121 passed / 5 failed**, a wszystkie 5 to znane flake'y na trasach
    NIEZWIĄZANYCH ze zmianą: `ekipa-full` firefox/SE (721/735 px),
    `ekipa-full-open` SE/14 (391/731 px), `tradycja-top` SE (15 px).
    **Wszystkie 45 zrzutów `work-index-*`, `work-detail-*`, `chrome-*`
    i `index-*` mają różnicę 0 px.** Argument strukturalny się zgadza:
    `open-detail.ts` i `WorkDetail.astro` konsumują wyłącznie
    `/realizacje/` i `/`, a `data-overlay-kind` nie jest w żadnej regule
    CSS (poza `startDrag`).
  - **ZNANE, NIETKNIĘTE (do decyzji Mateusza)**: wciśnięcie myszy
    w panelu i puszczenie POZA nim (np. dryf 60 px w dół ze strzałki,
    która stoi 22 px nad dolną krawędzią modala) zamyka detal — `click`
    trafia wtedy we wspólnego przodka, czyli w scrim, a delegacja
    „klik w tło" w `overlay.ts` nie sprawdza, gdzie zaczął się gest.
    Stan ZASTANY od 4.3, nie regresja tej sesji; lekarstwo (zapamiętać
    cel `pointerdown` i zamykać tylko, gdy OBA końce były w tle) rusza
    moduł współdzielony z menu mobilnym, więc świadomie odłożone.
  - Bramki 2026-09-01: format:check / lint / typecheck (0 errors) /
    unit **91 passed** / build / e2e **670 passed, 0 failed**
    (548 skipped; było 664/542 — +6 to nowa para × 3 profile) / visual
    **121 passed** na progu zerowym.

- **Podmiana portretu Łukasza + domknięcie poprawek klienta — WYKONANE**
  (2026-09-12, branch `fix/portret-lukasza`, PR #26, squash `7074660`).
  Zdjęcie Łukasza na `/` i `/ekipa-eha/` było TYMCZASOWYM portretem
  wygenerowanym przez AI — klient dostarczył prawdziwe. ZERO nowych
  mechanik w warstwie widoku, ale sesja odsłoniła **błąd w kodzie ruchu
  strony głównej**, ukrywany dotąd przez baseline'y (niżej, lekcja 3).
  - **1. Zdjęcie: jeden plik, oba miejsca.** `/` (zajawka 01,
    `HomeEkipa.astro`) i `/ekipa-eha/` (biogram) ładują TEN SAM
    `src/assets/lukasz-portrait.webp`, więc podmiana w miejscu pokryła
    oba — markup i CSS NIETKNIĘTE (`sepia(.22) saturate(.88)`, mgiełka
    „starego druku" `soft-light` na ekipie, `object-position`). Kadr 2:3
    460×690 (18 008 B wobec 17 558 B), **głowa zajmuje 54 % wysokości
    kafla** — dobrane pomiarem: surowe zdjęcie dawało 48 %, placeholder
    AI 63 %, a widoczny pas kafla to `y 2,2–84,2 %` assetu (cover +
    `object-position: center 12%` przy proporcji okna ~0,81).
    **Korekta tonu WYPALONA W PLIK** (`modulate` sat 0,74 / bright 0,94,
    `sharpen` 0,5): surowy plener z zielenią i czerwonym dachem po
    nakładce CSS świecił jaśniej niż reszta serwisu i odstawał od
    sąsiedniego kadru Maćka. Świadomie nie ruszono `filter` w CSS —
    to rozjechałoby dwa portrety na poziomie kodu.
  - **2. Treść.** Biogram Łukasza wymieniony w całości na finalną wersję
    klienta (jeden `CollapsibleText`, więc oba progi naraz); nagłówek
    „Od sieci korporacyjnych do **sieci** słupowo-ryglowych" →
    „do **konstrukcji**…" (jeden `h2` wspólny dla progów, zgodnie
    z podpisem, który zajawka `/` ma od 4.2). Domknięte cztery z pięciu
    „bliźniaków tekstowych" odłożonych 2026-09-01: „ustrój/ustroje" →
    „konstrukcja/konstrukcje" (ekipa ×1, kompetencje ×3, w tym stała
    `CIES_CARDS`) i „placu boju" → „placu budowy" (obsługa).
    **ZOSTAJE otwarty jeden**: blok „ZADZWOŃ DO NAS" na `/kontakt/`
    wciąż monospaced (krój ujednolicono tylko w zajawce 06 na `/`);
    przecinek przed „oraz" w CTA obsługi dalej dosłownie wg klienta.
  - **Testy treści**: asercja nagłówka w `ekipa.spec.ts`, zdanie
    o placu budowy w `obsluga.spec.ts` oraz TRZY sondy „końcówka
    zwijanego bloku jest widoczna" — sentinel „poznał Maćka." →
    „optymalne dla inwestora." (to kontrakt strukturalny, nie asercja
    o treści; nowy biogram nie wspomina o poznaniu Maćka, czego biogram
    Maćka niżej nadal się domyśla — świadomie zostawione, treść klienta).
  - **ZASIĘG BASELINE'ÓW: 35 zrzutów na platformę**, zmierzone progiem
    zbitym do zera (procedura `testing.md`; `git diff` na configu
    i specach czysty). Każdy diff = JEDNO zwarte pasmo dokładnie tam,
    gdzie zmiana, zero szumu parallaxu. Czerwonych przy dzisiejszych
    progach: 17 na darwinie, 16 na linuksie (`obsluga-full` 1366
    i `kompetencje-full` pixel-5 mieszczą się pod progiem zależnie od
    platformy — progi per-shot mają różne SKUTKI na różnych OS-ach).
    Regeneracja: **`mode=all` dla `index.spec.ts`, `mode=changed` dla
    ekipy/kompetencji/obsługi** (decyzja Mateusza) — linux 22 pliki,
    darwin 23. Świadomy dług: trzy słowa tekstu w `kompetencje-full*`
    i `obsluga-full` pod progiem.
  - **LEKCJA 1: „zielony ≠ aktualny" w najgroźniejszej postaci.**
    WSZYSTKIE SZEŚĆ `index-full` przechodziło na zielono z NIEAKTUALNĄ
    treścią: kafel portretu to ~0,8 % strony głównej, więc chował się
    pod progiem **0,008**, podniesionym 2026-09-01 z powodu parallaxu.
    Tryb `changed` zostawiłby w baselinie `/` **twarz człowieka, którego
    nie ma na stronie**. Wniosek: przy podmianie MEDIUM zawsze mierz
    progiem zerowym i rozważ `all` dla trasy, na której medium leży —
    im wyższy per-shot próg, tym więcej pod nim się mieści.
  - **LEKCJA 2: `mode=all` potrzebuje budżetu na DWA zrzuty, nie jeden.**
    Pierwszy przebieg workflow (run 34710056719) padł na
    `chromium-1920/index-full`: „generating new stable screenshot
    expectation" → `Timeout 5000ms`. `changed` robi JEDEN zrzut
    i porównuje z gotowym baselinem, a `all` musi wygenerować stabilną
    referencję z DWÓCH kolejnych identycznych zrzutów. `index-full` był
    **jedynym zrzutem fullPage w projekcie bez `FULLPAGE_SHOT_TIMEOUT_MS`
    = 20 s** (ta sama anomalia co brakujący per-shot próg, domknięty
    w Etapie 5), a `/` to najwyższy dokument projektu (1920×12272) —
    lokalnie para zrzutów zajmuje ~13 s. Budżet dodany; czas nie rusza
    renderu, więc zero wpływu na baseline'y.
  - **LEKCJA 3 (BŁĄD W KODZIE, nie w teście): `home-motion.ts` nigdy nie
    dostał poprawki `drop()` z Etapu 4.4 cz. 1.** Trzymał kształt sprzed
    niej: nasłuchy `animationend`/`animationcancel` zakładane PRZED
    nadaniem `.in` i BEZ gałęzi „`animation-name: none` → domknij stan
    od ręki". Gdy `freeze.css` (wstrzykiwany 400 ms po załadowaniu)
    zdąży przed dynamicznym importem modułu, animacja rysowania w ogóle
    nie startuje, nie pada ŻADNE zdarzenie i ryciny hero `[data-ryc-auto]`
    zostają w zamaskowanym stanie startowym. `content-motion.ts` ma tę
    gałąź od 4.4 z komentarzem opisującym dokładnie ten flake — port
    do `home-motion` to jedyna zmiana produkcyjna tego PR-a poza
    treścią (przy normalnie biegnącej animacji zachowanie bez zmian).
    Objaw: `index-top` SE przeskakiwał między „ryciny narysowane"
    a „brak lewej" — **7 193 px w jednym paśmie y 180–339**, w JEDNYM
    dniu w obie strony, i na linuksie (bot), i na darwinie. Po poprawce
    ten sam zrzut różni się o **226 px włosowego szumu**, a trzy kolejne
    przebiegi są identyczne. Podejrzewając „wyścig rysowania" na innym
    module ruchu sprawdź NAJPIERW, czy ma gałąź `animationName === "none"`
    i czy `drop()` leci PO `.in`.
  - **LEKCJA 4: „intruz czy dług" rozstrzyga pomiar pasm, nie liczba
    plików.** `mode=all` ruszył 10 plików zamiast oczekiwanych 6 —
    doszły 4 × `index-top`, których podmiana portretu dotknąć nie może
    (kafel jest głęboko pod zgięciem). Pomiar rozdzielił je co do jednego:
    `chromium-pixel-5` 977 px / maxΔ 23 / 29 włosowych pasm,
    `webkit-iphone-14` 351 px / maxΔ 24 / 24 pasma, `firefox-desktop`
    125 px / maxΔ 94 / 7 pasm = szum rastra glifów; `webkit-iphone-se`
    11 859 px w JEDNYM zwartym paśmie = treść. Dwa niezależne dowody
    kierunku: (a) TEN SAM przebieg workflow złapał ryciny NARYSOWANE
    w `index-full` na tym samym profilu i na pozostałych pięciu
    profilach `index-top`; (b) lista porażek joba `e2e` w CI (przeciwko
    starym baseline'om) NIE zawierała `index-top` SE, czyli CI renderuje
    je narysowane. Wszystkie 4 przywrócone, `index-full` ×6 zostały.
  - **Znani intruzi — AKTUALIZACJA**: `index-full` SE/14 i
    `kompetencje-full` firefox-desktop zmieniały się w tym PR-ze
    LEGALNIE (są na liście zmiany), więc lista intruzów nie jest
    bezwarunkowa — czytaj ją razem ze zmierzonym zasięgiem konkretnego
    PR-a. `index-top` na profilach mobilnych po lekcji 3 **przestaje
    być kandydatem na intruza** (źródło flake'a usunięte w kodzie).
  - Bramki 2026-09-12: format:check / lint / typecheck (0 errors) /
    unit **91 passed** / build / e2e **670 passed, 0 failed** / visual
    **126 passed**; CI na `dceb45c` zielone w komplecie (`quality`,
    `e2e`, `lighthouse`), `prod-smoke` po merge'u zielony. Produkcja
    zweryfikowana: nowy asset serwowany (`lukasz-portrait.Ci-Cx_Wr.webp`,
    18 008 B), oba teksty na miejscu.
  - UWAGI dla kolejnych sesji: kandydat **zamrożenia transformów
    `[data-plx]` w `revealSweep`** przed zrzutem fullPage jest NADAL
    otwarty (ten PR go nie ruszył, bo mieszanie infrastruktury testowej
    z podmianą treści zaciera przyczyny); po lekcji 3 warto przy okazji
    sprawdzić, czy `tradycja-motion.ts` nie ma tej samej luki co
    `home-motion` (ma animacje dwustanowe na transitions, więc raczej
    nie — ale nie było to weryfikowane).

- **PUNKT WYJŚCIA DO ETAPU 7** (2026-09-14) — zebrane w jednym miejscu,
  bo dotąd było rozsypane po czterech wpisach powyżej.
  - **Klient ZAAKCEPTOWAŁ poprawki** (2026-09-14) — warunek wstępny
    Etapu 7 spełniony, przekazanie może ruszyć.
  - **Sekrety: jedno źródło prawdy = 1Password** (stan 2026-09-14,
    zweryfikowany). Wcześniej były rozsypane po kilku menedżerach
    i notatniku — to już nieaktualne. Cała lista przekazania (hasło
    i Setup Key MFA Resenda, recovery codes `pracownia-eha-cms`, klucze
    R2, dane The Camels) idzie z tej jednej listy.
  - **Co zostało do zrobienia** (szczegóły: `docs/pracownia-eha-web-creation-process.md`
    §B.7, uzupełniona 2026-09-14): umowa (draft OD ZERA → prawnik),
    instrukcja panelu PL jako **PDF**, 2FA konta CMS na telefonie
    klienta, przekazanie konta Resend, **backupy Część D poziom 1**,
    szkolenie ZDALNE (Mateusz udostępnia ekran; pierwszą realizację
    edytują wspólnie, drugą klient sam przy nim), dodanie klienta jako
    WŁAŚCICIELA w Search Console.
  - **Backupy = największe otwarte ryzyko projektu.** Zmierzone
    2026-09-14: `rclone` NIEZAINSTALOWANY, katalogu kopii brak ⇒
    R2 `eha-media` (bez wersjonowania) jest JEDYNĄ kopią mediów.
    Robić PRZED wgraniem materiałów klienta. Dysk zewnętrzny dojdzie
    później — przeniesienie kopii to wtedy osobny proces.
  - **Treść: 6 wpisów testowych** (w trzech ten sam film `0:31`).
    Podmiana na materiały klienta jest częścią szkolenia, nie opcją.
  - **Logowanie do `/admin` — dwa konta, różne możliwości** (sprawdzone
    2026-09-14 w rulesecie): bypass `main-protection` ma WYŁĄCZNIE
    `pracownia-eha-cms` (id 319944435). Konto `mateuszhadrian`
    (id 51875278) otwiera panel jako collaborator, ale **zapis wpisu
    odbije się o ruleset** — nadaje się do zrzutów ekranu do instrukcji,
    nie do edycji treści. Pierwsze logowanie klienta z jego urządzenia
    wywoła weryfikację GitHuba kodem na `eha@`.
  - **Instrukcja panelu — ustalenia formy**: PDF, tekst bez zrzutów ALBO
    ze zrzutami, jeśli logowanie do panelu przejdzie bez kodu; zrzuty
    wpisu robić z **odznaczonymi „Show Preview" i „Sync Scrolling"**
    (zaciemniają widok), a w instrukcji dać osobny punkt, żeby klient
    odznaczył je przy pierwszym wejściu w realizację.
  - **Pozycje ODŁOŻONE poza Etap 7** przeniesione do
    `docs/optional-todos.md` (nowy plik): kolizja plakietki z `×`,
    cięższy wariant znaku faviconu przy dpr 1, zamrożenie `[data-plx]`
    w `revealSweep`, monospaced „ZADZWOŃ DO NAS" na `/kontakt/`,
    backup poziomu 2 (off-site), przecinek przed „oraz" w CTA obsługi.
    Tam też mieszka utrzymanie cykliczne (Worker auth, Sveltia 0.178.0).

- **Parametry realizacji (specs) OPCJONALNE — WYKONANE** (2026-09-14,
  branch `feat/specs-opcjonalne`). Klient nie zawsze ma komplet
  parametrów, a schemat wymagał ≥1 pary — realizacji bez parametrów nie
  dało się zapisać. Zmiana w TRZECH miejscach naraz (reguła
  cms-realizacje): Zod `specs` → `.default([])` (brak klucza — tak
  zapisuje Sveltia przy `omit_empty_optional_fields` — i pusta lista
  równoważne, oba dają `[]`); panel `min: 1` → `required: false`
  (dokumentacja Sveltii: przy `required: false` pusta lista = pusta
  tablica; wersja 0.178.0 nie bumpowana); `WorkDetail.astro` renderuje
  `.dt-specs` WARUNKOWO (`hasSpecs`), a `.dt-about` dostaje wtedy klasę
  `dt-about--last` z dolnym odstępem do stopki (mobile 34 px = dawny
  `padding-bottom` bloku; desktop `clamp(20px,1.81vw,29px)` = dawny
  `margin-top` bloku przed linią CTA). Przy wpisie Z parametrami markup
  i CSS identyczne jak dotąd. `paras`/`gallery` dalej min 1. Testy: unit
  (obie postaci JSON akceptowane → `[]`; `config.yml`: `paras` min 1,
  `specs` `required: false` bez `min`), e2e `work-index.spec.ts`
  (z parametrami: nagłówek + wiersz na parę; bez parametrów: brak
  `.dt-specs` — biega, gdy w kolekcji jest taki wpis, inaczej skip
  z powodem). Fixture wizualny NIETKNIĘTY (wszystkie wpisy z parametrami)
  ⇒ **zasięg baseline'ów ZERO, zmierzony** progiem zerowym
  (`maxDiffPixelRatio: 0` + `maxDiffPixels: 0`, także per-shot
  w `work-index`/`index`) na specach `work-index`/`index`/`chrome`:
  43 z 45 zrzutów 0 px; dwa na `webkit-iphone-se` (`index-top` 43 px,
  `index-full` 1656 px) w powtórce dały **0 px oba**, a w trzecim
  przebiegu znów 43/0 — szum między przebiegami na tym samym buildzie,
  nie zmiana. Pełny zestaw wizualny na progach domyślnych: 125 passed /
  1 failed = `kompetencje-full-open` webkit-14 (znany flake, zielony
  w izolacji ×2, trasa bez związku). Weryfikacja ręczna w dev
  (`REALIZACJE_DIR` na katalog tymczasowy poza repo, 390/1440 px):
  bez parametrów akapity kończą się odstępem 34 px / 26 px przed CTA,
  z parametrami render bez zmian. Wpis testowy
  `instalacje-w-zabytkowej-oficynie-sroda-slaska` dostał usunięty klucz
  `specs` (ręcznie, przez Mateusza — panel na `main` miał jeszcze
  `min: 1`), żeby kontrakt e2e „bez parametrów" biegał w CI. Do
  weryfikacji na produkcji po merge'u: zapis wpisu z zerem parametrów
  w panelu (jedyna rzecz, której lokalnie nie da się sprawdzić bez
  commita na main).

- **Poprawki po szkoleniu klienta + strona 404 — WYKONANE** (2026-09-18,
  branch `fix/poprawki-po-szkoleniu`; szkolenie z panelu 2026-09-17).
  Od szkolenia treść realizacji edytuje WYŁĄCZNIE klient przez panel —
  wpisów nie ruszamy (także testowego z „Kadr: 0% 0%").
  - **1. Pole „Kadr" ignorowane w podglądzie pełnoekranowym.** Podgląd
    klonuje kadry galerii RAZEM z inline `object-position`; przy `cover`
    (galeria/siatka/zajawka) pozycja wybiera wycinek, ale przy `contain`
    przesuwa CAŁE zdjęcie w obrębie ekranu — „0% 0%" stało przy lewej
    krawędzi. Lekarstwo: `object-position: center !important` w
    `.lb-media` (WorkDetailOverlay.astro; `!important`, bo inline wygrywa
    z klasą). Mechanizm open-detail NIETKNIĘTY, panel i schemat bez zmian
    (decyzja Mateusza). Kontrakt e2e wstrzykuje „0% 0%" na kadr galerii —
    niezależny od treści kolekcji.
  - **2. Tło w chwili ładowania = gładki krem.** PRAWDZIWY MECHANIZM:
    mikro-fade nawigacji wewnętrznej (`html.nav-fade body { opacity: 0 }`
    w BaseLayout, ≤ 300 ms do `document.fonts.ready`) NIE gasi tła body —
    tło body przechodzi na PŁÓTNO okna, którego opacity nie dotyczy. Przez
    te 300 ms (na wolnym łączu pełne — fonty nie zdążą) widać było gołe
    tło body, a to był kafelek `paper-tile` w PEŁNEJ intensywności,
    powielony w siatkę (odtworzone wymuszeniem `nav-fade` — obraz 1:1
    ze zgłoszenia). Wszystkie trasy malują papier przez PaperBackdrop,
    więc body = `var(--bg-cream)` (baza widoków) i przejście wygląda jak
    strona bez delikatnej tekstury. `paper-tile` zostaje tylko w Navbarze.
    **Mobile: `LoadingOverlay` z szablonu USUNIĘTY** (komponent, import
    w BaseLayout, reguła w `freeze.css`) — po 250 ms wolnej nawigacji
    wjeżdżał płaski krem `#f5efe3` (inny odcień niż strona) z zielonym
    rombem i logo odwróconym do BIELI (niewidoczne); nigdy nie dostał
    „finalnego wyglądu Etapu 4/6", a próg 861 px był z delunga. Teraz na
    wolnym przejściu zostaje stara strona (pasek postępu przeglądarki),
    potem nowa na tym samym kremie — jak na desktopie. Kontrakt e2e na
    8 trasach: body bez obrazka, kolor = baza kontenera PaperBackdrop,
    brak `[data-loading-overlay]`.
  - **3. Polaroidy zajawki 02 na niskim ekranie desktop.** Karty stoją
    procentowo (trzecia `top: 60.5%`) w sekcji `max(--svh, 550px)`, więc
    na niskim oknie wystawały i `overflow: hidden` sekcji je UCINAŁ.
    Teraz: (a) ryciny desktopowe w WŁASNEJ warstwie przycinającej
    `.re-rycd` (bez z-index/isolation — multiply spłaszczonych rycin dalej
    miesza się z papierem; ⚠️ z-index na `.re` stworzyłby kontekst
    układania i zabił blend), sekcja bez overflow; (b) `.re-pol`
    `z-index: 1` — karta leży NAD sekcją kompetencji; (c) limit szerokości
    z wysokości sekcji `min(clamp(235px,22.64vw,362px),
max(--svh,550px)·0.5267 − 72px)` + tytuł `min(…, 7.8cqi)`
    (`container-type` na karcie) — PROPORCJONALNE zmniejszenie wszystkich
    kart, żeby nie weszły na nagłówek „Kompetencje i technologie" (stoi
    56 px pod krawędzią sekcji przy niskich ekranach). Zmierzone: przy
    ≥ 720 px wysokości karty BEZ ZMIAN (1920×1080 … 1280×720 — te same
    szer./wys. co przed zmianą); przy 560–700 px odstęp od nagłówka
    31–51 px. Kontrakt e2e: 3 wysokości × profile desktop (karta
    trafiana `elementFromPoint` przy dolnej krawędzi = nieucięta i na
    wierzchu, odstęp ≥ 16 px) + „zwykła wysokość = szerokość z eksportu".
  - **4. Strona 404** (`src/pages/404.astro` → `dist/404.html`). Bez niej
    Cloudflare Pages odpowiadał na śmieciowy adres STRONĄ GŁÓWNĄ z kodem
    200 (soft-404). Teraz prawdziwy status 404 pod adresem dowolnej
    głębokości (preview też). BaseLayout dostał prop `noindex`
    (`robots noindex`, BEZ canonicala i og:url); sitemapa pomija 404 sama
    (@astrojs/sitemap — kontrakt seo „dokładnie 8 tras" bez zmian); bez
    JSON-LD; pełny navbar (domyślny, bez `[data-navref]`) + stopka;
    PaperBackdrop; duże „404" Garamond z `lining-nums` (cyfry nautyczne
    EB Garamond dają „4" z ogonkiem), h1 dla czytników „Błąd 404 — nie
    znaleziono strony" (`sr-only`), komunikat „Strona o podanym adresie
    nie istnieje. Sprawdź adres i spróbuj ponownie.", przycisk obrysowy
    „← Powrót na stronę główną" (wzorzec `zaj-out`); rycina house1 z alfą
    z repo; ZERO JS widoku i ZERO nowych assetów. Linki absolutne (ta sama
    treść pod `/a/b/c/`). Testy: `tests/e2e/not-found.spec.ts` (status,
    meta, SSR bez JS, nawigacja z adresu zagnieżdżonego, środek
    pierwszego ekranu, tło, tylko moduły chrome'u), axe na 404 (allowlista
    PUSTA), smoke prod (status 404 + noindex na deployu), visual
    `tests/visual/not-found.spec.ts` (not-found-top / -full).
  - Bramki 2026-09-18: format:check / lint / typecheck (0 errors) / unit
    93 passed / build / e2e **795 passed, 0 failed** / visual not-found
    `--ignore-snapshots` 12 passed.
  - **ZASIĘG BASELINE'ÓW pkt 1–3 = ZERO, zmierzony** progiem zerowym
    (config + per-shot, przywrócone `git checkout`): 113 passed,
    13 czerwonych wyłącznie w `kompetencje-full*`, `obsluga-full`,
    `tradycja-full-open` 14 — **PRZEBIEG KONTROLNY ze STARYM tłem body
    dał IDENTYCZNE liczby co do piksela** (9852 / 5964 / 11533 / 417 /
    1856 / 4706 / 189 / 174 / 105 / 145 / 149 / 3352 / 2492), czyli to
    świadomy dług z sesji portretu + znane flake'i, nie ta zmiana.
    Polaroidy: profile desktop mają 1080/768 px wysokości, gdzie limit
    nie działa ⇒ `index-*` 0 px. **Do wygenerowania: `not-found-*`
    (12 plików na platformę)** — workflow linux → darwin na końcu.

- **Stałe linki do realizacji — WYKONANE** (2026-11-02, kod+testy;
  branch `feat/linki-realizacji`; analiza i przebieg:
  `docs/analiza-linki-realizacji.md`). Prośba klienta: link do konkretnej
  realizacji, który można wysłać ludziom, przy przeglądaniu 1:1 jak dotąd.
  - Podstrona `/realizacje/<plik>/` per wpis (własny tytuł, opis, canonical,
    `og:image` = okładka 1200×630 JPEG przez `/cdn-cgi/image` z gravity
    z „Kadru") = lista z detalem otwartym od wejścia, bez animacji. Pasek
    adresu podąża za detalem (push / replace przy projnav / wpis podglądu),
    „wstecz" zamyka podgląd, potem detal. Kafle `/realizacje/` i `/` to
    linki do podstron. Stopka detalu: **„Udostępnij realizację" zamiast
    „Skontaktuj się z nami"**, bez „CHCESZ WIĘCEJ INFORMACJI?" (decyzja
    Mateusza). 404 z wariantem dla usuniętej realizacji. `overlay.ts`
    nietknięty; zmiany mechanizmu ADDYTYWNE w `open-detail.ts` (piąte
    świadome odstępstwo od „work 1:1").
  - **Identyfikator = NAZWA PLIKU, nie pole „Slug"** — Sveltia 0.178.0 NIE
    przemianowuje pliku przy zmianie pola (zmierzone: `…-sobotka.json`
    z polem `…-proszowka`; SPROSTOWANIE zapisu w `cms-realizacje.md`).
    Plik przemianowany na `…-proszowka.json` za zgodą Mateusza, przed
    pierwszym udostępnionym linkiem. Od teraz przemianowanie pliku = zerwane
    linki.
  - **Po merge'u treści klienta**: domyślny `generateId` loadera `glob`
    bierze `id` z POLA `slug` (nie z nazwy pliku) — naprawione jawnym
    `generateId` w `content.config.ts`; dwa przerobione przez klienta
    wpisy przemianowane za zgodą Mateusza (szczegóły: analiza §7,
    `cms-realizacje.md`). e2e po merge'u 874 passed.
  - Przy okazji: realny błąd a11y zastany od 4.3 (tor galerii mobile
    nieosiągalny klawiaturą) — naprawiony; allowlista axe PUSTA.
  - Bramki 2026-11-02: format/lint/typecheck/unit(**102**)/build/e2e
    **868 passed / 1 failed** (sonda `/api/kontakt` przy `BASE_URL` —
    artefakt obejścia portu 4399 zajętego przez preview hadrianm-web,
    lekcja w `testing.md`). Visual na progu zerowym: **3 zmienione**
    (`work-detail-open` × 3 profile mobilne — zamierzona stopka), 54 × 0 px.
    **Do wygenerowania przez Mateusza**: te 3 × 2 platformy (workflow linux
    `mode=changed` dla `work-index.spec.ts` → darwin na końcu).
  - Znany flake (nowy na liście): `not-found-full` webkit-iphone-14,
    dwustanowy 8490 px — przebieg kontrolny na kodzie `main` dał to samo.
  - Do zrobienia poza repo: test na telefonach (gest wstecz iOS, wstecz
    Androida, menu udostępniania, podgląd linku w WhatsAppie) + punkt
    w instrukcji klienta „Jak udostępnić realizację" / „nie zmieniaj pola
    Adres linku".

- **„Inne realizacje w ramach inwestycji" (do 2026-11-04 „…z inwestycji")
  — WYKONANE** (2026-11-03, PR #33,
  branch `feat/inne-realizacje`; analiza, makiety i przebieg:
  `docs/analiza-inne-realizacje.md`). Prośba klienta: opcjonalna lista
  linków do innych realizacji na samym dole detalu.
  - Schemat w TRZECH miejscach: `related: string[]` (NAZWY PLIKÓW,
    `.default([])`), pole panelu = lista z relacją (`{{slug}}` = nazwa
    pliku, samowykluczenie filtrem, `dropdown_threshold: 0` = zawsze
    select — wszystko zweryfikowane na Sveltii 0.178.0 backendem
    `test-repo` poza repo), `.dt-rel` w `WorkDetail.astro` + lista
    w `WorkStaticDetail` (bez JS). Martwe odwołania / duplikaty /
    samowskazanie pomija `resolveRelated()` z ostrzeżeniem w logu buildu.
  - Decyzje Mateusza: ręczna lista (nie grupowanie), bez symetrii, zwykła
    nawigacja (mechanizm detalu nietknięty), wygląd wg makiety, bez
    aktualizacji instrukcji klienta.
  - Testy: unit **126** (resolver, schemat, config, fixture); e2e
    `work-links.spec.ts` — wariant „z powiązaniami" robi skip, dopóki
    klient ich nie doda (zweryfikowany na fixturze: 24 passed / 6 profili,
    axe 0); visual: NOWY `work-detail-related` (4 profile), istniejące
    zrzuty `work-index`/`index`/`chrome` — **0 px przy progu zerowym**.
  - **Do wygenerowania przez Mateusza**: 4 × `work-detail-related`
    × 2 platformy (workflow linux `mode=changed` dla
    `tests/visual/work-index.spec.ts` → darwin na końcu).
  - **Test klienta na produkcji — ZALICZONY** (2026-11-04): powiązanie
    „Relokacja domu z bala" ↔ „Budowa nowej więźby dachowej" działa.
  - **Poprawki klienta** (2026-11-04, branch `fix/inne-realizacje-poprawki`,
    analiza §10): pozycja = sam tytuł (bez miejscowości/roku), odstęp nad
    sekcją 44 px mobile / `clamp(36px,3vw,48px)` desktop, bez linii pod
    nagłówkiem (linia obok zostaje), nowa nazwa w nagłówku, panelu i wersji
    bez JS. Nagłówek zawija się na 320 px — linia obok ma minimum 32 px
    i stoi przy ostatnim wierszu. Baseline'y: tylko `work-detail-related`
    (4 profile × 2 platformy; reszta 0 px przy progu zerowym). Przy
    okazji: baseline 1920 z PR #33 miał kolumnę tekstu pod RÓŻOWĄ maską
    wideo (maska bierze prostokąt slajdu z filmem leżącego poza kadrem) —
    w tym zrzucie maska tylko na mobile; ten sam dług `work-detail-open`
    1920 → `docs/optional-todos.md` pkt 7.

- **Menu bez „Obsługi budowy", Kompetencje w rzędzie głównym — WYKONANE**
  (2026-11-04, branch `fix/menu-kompetencje`; prośba klienta).
  ŚWIADOME ODSTĘPSTWO od designów (eksporty mają Kompetencje w „O nas"):
  menu na obu progach = `O nas ▾` (Ekipa EH/A, Tradycja i ekologia) ·
  Realizacje · Kompetencje i technologie · Kontakt. „Obsługa budowy"
  NIE MA pozycji ani w menu, ani w stopce (decyzja Mateusza: stopka idzie
  za menu — Kompetencje w kolumnie OFERTA/STRONY). Podstrona
  `/obsluga-budowy/` ŻYJE: sitemapa, linki z zajawki 04 na `/`, bezpośredni
  adres; na niej żadna pozycja menu nie jest bieżąca. Zmiana = dwie listy
  w `src/i18n/nav.ts` (Navbar i Footer je konsumują), mechanika paska/
  dropdownu/akordeonu nietknięta. Zmierzone: pasek desktop rośnie o
  92–113 px, przy 1024 px zostaje ~300 px luzu do logo; etykieta w sheecie
  mieści się w jednej linii na 320 px. Testy `navigation.spec.ts`:
  dropdown 2 podstrony, rząd główny + brak linku do obsługi (desktop,
  sheet, stopka), wskaźnik bieżącej strony w tonie ciemnym przeniesiony
  z `/obsluga-budowy/` na `/kompetencje-i-technologie/`. Bramki: format/
  lint/typecheck/unit(126)/build/e2e 901 passed / 1 failed (znana sonda
  `/api/kontakt` przy `BASE_URL` — 4399 zajęty przez hadrianm-web).
  Zasięg baseline'ów: 78 czerwonych + 24 „zielone, ale nieaktualne"
  (desktopowe `*-full` i `kontakt-top` 1920/firefox — pasek i stopka pod
  progiem) na platformę.

- **6 realizacji na stronę na desktopie — WYKONANE** (2026-11-05, branch
  `feat/realizacje-6-na-strone`; prośba klienta). `WORK_PAGE_SIZE` 4 → 6
  (wartość z eksportu; unieważnia korektę 4.3 dla desktopu),
  `WORK_MOBILE_STEP` zostaje 4 — mobile bez zmian. Przy obecnych 6 wpisach
  paginacja desktop NIE RENDERUJE SIĘ (`pages > 1`), wróci sama przy 7.
  ⚠️ Pozytywne testy paginacji (`work-index.spec.ts`) robią wtedy skip, więc
  CI jej nie pokrywa; biega wariant „brak kontrolek, siatka pełna". Zweryfikowane
  jednorazowo buildem z 13 wpisami poza repo (`REALIZACJE_DIR`): strony
  6/6/1, ostatnia strona blokuje „następną", wejście z linku trafia na
  właściwą stronę, mobile 4 → 8. Bramki: e2e work-index/work-links/
  navigation/a11y 340 passed, 0 failed; unit 126. Zasięg baseline'ów
  (próg zerowy, specy work-index + chrome): **3 z 37 zrzutów** —
  `work-index-full` × 3 profile desktop (fixture 5 wpisów: strona rośnie
  o ~395 px i traci kontrolki). **Do wygenerowania przez Mateusza**:
  3 × 2 platformy (workflow linux `mode=changed` dla
  `tests/visual/work-index.spec.ts` → darwin na końcu).

- **Teksty klienta (Realizacje / Kontakt / Tradycja) + marka „EHa" —
  WYKONANE** (2026-11-09, branch `fix/teksty-klienta-3`). 32 podmiany
  tekstów + 6 usunięć wg listy klienta; ZERO nowych mechanik.
  - **Marka w tekstach = „EHa"** (było „EH/A") na całym serwisie: tytuły
    kart, opisy, JSON-LD `name`, manifest, aria, alt, maile formularza
    (nadawca/temat/podpis), polityka. Wersaliki z małym „a" wpisane wprost
    („PRACOWNIA EHa", „REALIZACJA EHa") — nigdzie nie stoją pod
    `text-transform: uppercase`. **Rysunek logo (SVG/favicon/og-image)
    dalej pokazuje „EH/A"** — to grafika. ⚠️ Po deployu fraza monitora
    UptimeRobot „Pracownia EH/A" przestaje występować — zmienić na
    „Pracownia EHa".
  - **Strona główna CELOWO bez zmian treści** (zajawki `Home*.astro`
    i tytuł karty `/` jak na `main`, łącznie z „EH/A" w zajawce Ekipy) —
    klient przyśle gotowe teksty `/`; przy ich podmianie zamienić też
    pozostałe „EH/A". Pasek i stopka na `/` są już „EHa" (wspólne).
  - `/kontakt/`: pod kaflami telefonów od razu blok e-mail (desktop: ta
    sama granica co dotąd); usunięte pudło godzin z tagiem, „ODPOWIADAMY
    W CIĄGU 2 DNI…", sekcja „Wolisz formę pisemną?" z ryciną kałamarza
    (asset `kalamaz-rycina1-m.webp` nieużywany, plik zostaje),
    „Pracujemy na Dolnym Śląsku…"; `<noscript>` przeniesiony do bloku
    e-mail; komunikat po wysyłce bez godzin; przycisk „Wyślij →".
  - `/tradycja-i-ekologia/`: manifest = JEDEN akapit, na desktopie
    `column-count: 2` w kolumnach 2–3 gridu (dwie osobne kreskowane linie
    przez `::before`/`::after`); upcycling bez dolnej części (`.up-g2`,
    kadr „NOWA WIĘŹBA…", cegła/relokacja; badge relokacji zostaje na
    desktopowym kadrze, na mobile znika z akapitem); trwałość = 2 akapity
    w `column-count: 2` z `orphans/widows: 1` (bez tego 3 vs 5 wierszy)
    i BEZ odstępu między akapitami na desktopie (decyzja Mateusza);
    „Efektywność energetyczna" — oba akapity identycznym krojem
    i rozmiarem (reguła `.mik-p1` desktop usunięta); diagram:
    STRONA WEWNĘTRZNA / ŚCIANA / STRONA ZEWNĘTRZNA (mieszczą się).
    Dywiz między słowami w tekstach klienta → pauza „—" (spójność).
  - Testy: `kontakt.spec.ts` (nowe h2, kontrakt „usunięte bloki nie
    wracają", e-mail bezpośrednio pod telefonami — grubość ramki, nie
    styl: preflight daje każdemu `border-style: solid`; sonda rycin
    zawężona do gołębia, test tagu godzin usunięty), `tradycja.spec.ts`
    (h1/h2, sentinel pudła upcyclingu = podpis kadru, kontrakt progu na
    `.tw-grid`), stringi „EHa" w 8 plikach. Bramki 2026-11-09:
    format/lint/typecheck/unit 126 / e2e 889 passed — porażki wyłącznie
    znane: sonda `/api/kontakt` przy `BASE_URL` (4399 zajęty przez
    hadrianm-web) + D-CH5 firefox (flake, 3/3 w izolacji).
  - **ZASIĘG BASELINE'ÓW (zmierzony)**: 76 czerwonych + 33 „zielone,
    ale nieaktualne" (próg zerowy) = 109 na platformę. Czerwone:
    `chrome-dropdown` ×3, `chrome-sheet` ×2, `chrome-sheet-akordeon` ×2,
    `ekipa-top/-full` ×6+6, `-full-open` ×3, `kompetencje-top` ×6,
    `-full-open` SE, `kontakt-top/-full` ×6+6, `obsluga-top` ×6,
    `-full` 1366, `polityka-top` 1920/firefox, `tradycja-top/-full`
    ×6+6, `-full-open` ×3, `work-index-top/-full` ×6+6. Pod progiem:
    `index-full` ×6, `not-found-full` ×6, `kompetencje-full` ×6,
    `polityka-full` ×6 + `-top` 1366, `obsluga-full` ×5,
    `kompetencje-full-open` pixel-5/14, `chrome-sheet-akordeon` 14 —
    wszystko to stopka/menu „EHa" i teksty z „EHa". Zero px: `index-top`,
    `work-detail-*`, `chrome-bar`, `not-found-top`.

- **Loader miniatur w galerii realizacji — WYKONANE** (2026-11-19, branch
  `feat/loader-miniatur`; zgłoszenie Mateusza: wolno ładująca się
  miniatura zostawiała sam ciemny kontener). Kadr galerii detalu widoczny
  dłużej niż `IMG_LOADING_DELAY_MS` (400 ms) bez obrazu pokazuje na
  środku plakietkę w kroju wskaźnika wideo: „POCZEKAJ, ŁADUJĘ ZDJĘCIE…",
  a na kadrze filmu „…ŁADUJĘ MINIATURĘ FILMU…" (klatka `.dt-poster`).
  Działa w galerii (sheet i modal) oraz na klonach w podglądzie
  pełnoekranowym; gasi ją `load` albo `error`. Szczegóły i trzy pułapki:
  `.claude/rules/sections.md` (Work). SZÓSTE świadome odstępstwo od
  „mechanizm work 1:1", addytywne (`watchImages`/`dropImgWaits`
  w `open-detail.ts`, przepływ otwierania/klonowania/nawigacji nietknięty).
  - Zakres ŚWIADOMIE zawężony do detalu: kafle `/realizacje/` i zajawki
    `/` nie mają wskaźnika (mają tytuł i gradient na kadrze, a na
    desktopie środek zajmuje pill „ZOBACZ REALIZACJĘ") — do decyzji
    Mateusza, czy dołożyć.
  - Plakietka wideo i plakietka kadru dzielą kropki `.dt-dots` — obie
    renderują je z odstępami („. . ."; Astro zostawia spację między
    `<b>`), stan zastany wskaźnika wideo, celowo identyczny.
  - Koszt zmierzony (build `main` vs gałąź): `open-detail` 12 063 →
    12 978 B raw / 4 086 → 4 392 B gzip; `/realizacje/index.html`
    67 075 → 73 060 B raw (plakietka w każdym kadrze każdego template'u).
  - Testy: 5 kontraktów w `work-index.spec.ts` (plakietka + gaszenie
    obrazem, gaszenie błędem, klon w podglądzie, próg mierzony
    W PRZEGLĄDARCE + „obraz szybszy niż próg nie zapala", klatka filmu).
    ⚠️ Kontrakt klatki filmu robi dziś SKIP — w treści produkcyjnej nie
    ma ani jednego wpisu z wideo (klient podmienił wpisy testowe);
    ścieżka zweryfikowana ręcznie na buildzie z fixture'em (chromium
    desktop + webkit mobile). Z tego samego powodu skipują wszystkie
    testy wideo w e2e.
  - Bramki 2026-11-19: format/lint/typecheck/unit(126)/build/e2e
    **916 passed, 0 failed**. **Zasięg baseline'ów = ZERO, zmierzony**
    progiem zerowym na `work-index`/`index`/`chrome` (49 zrzutów, 0 px).

- **CI: limity joba `e2e` + cache paczek apt — WYKONANE** (2026-11-19,
  branch `ci/e2e-limity-i-cache-apt`). PR #38 dwa razy zaświecił na
  czerwono bez żadnego padniętego testu: lustro Ubuntu oddawało zależności
  przeglądarek 322 kB/s i job wypadł poza limit 25 min, a rerun poza limit
  kroku instalacji (10 min). Zmiany wyłącznie w `.github/workflows/`:
  `timeout-minutes` joba 25 → **40**, kroku instalacji 10 → **15** (także
  w `update-visual-baselines.yml`), plus cache paczek `.deb` między
  biegami. Rozpoznanie obu klas fałszywych alarmów (limit czasu `e2e`
  i TBT `lighthouse` na wolnym runnerze): `.claude/rules/testing.md`.
  ⚠️ Cache apt NIE był testowany przed pushem (workflow nie da się
  uruchomić lokalnie) — pierwszy bieg zapisuje cache, dopiero DRUGI
  pokazuje trafienie („paczek z cache: N" > 0 i krótki krok instalacji).
  `prod-smoke.yml` ma ten sam krok instalacji BEZ cache i bez limitu —
  nietknięty.

- **Teksty klienta: Zespół / Oferta / strona główna + płynne reveale —
  WYKONANE** (2026-12-03, branch `feat/teksty-klienta-oferta`; arkusze
  klienta w `docs/data-from-client/*.xlsx` — NIE commitowane, repo jest
  publiczne).
  - „Ekipa EHa" → **„Zespół"** (adres `/ekipa-eha/` bez zmian),
    „Kompetencje i technologie" → **„Oferta"** pod **`/oferta/`**; stary
    adres = 301 w `public/_redirects` (jedyne przekierowanie serwisu;
    kontrakt `tests/unit/redirects.test.ts`, na deployu — `smoke.spec.ts`;
    lokalny `astro preview` przekierowań NIE wykonuje, więc ten smoke jest
    lokalnie czerwony z definicji). Zajawka „Obsługa budowy" zniknęła ze
    strony głównej (`HomeObsluga.astro` skasowany) — `/obsluga-budowy/`
    żyje bez linków wewnętrznych, na życzenie klienta. Spec wizualny
    `/oferta/` i jego zrzuty CELOWO zostały pod nazwą `kompetencje-*`.
  - Kafle/tytuły zajawki Oferty na `/` linkują do sekcji `/oferta/#…`
    (`src/lib/oferta.ts` = jedno źródło id i tytułów; `hash-anchor.ts`
    dociąga skok po zwinięciu akapitów i fontach — Safari nie ma scroll
    anchoring).
  - **Reveale tekstów `[data-rev]` prowadzi JS klatka po klatce**
    (`src/components/sections/reveal.ts`; zasady w `sections.md`).
    Diagnoza z nagrania ekranu iPhone'a (703 klatki): na `/` nagłówek
    „Oferta" przechodził 0 → 100 % w JEDNEJ klatce ~60 ms po wyzwalaczu,
    podczas gdy te same reguły CSS w sekcjach obok grały płynnie;
    pierwsza poprawka (`--rev-lead` = opóźnienie startu przejścia CSS)
    NIE wystarczyła i została usunięta. Do tego `will-change` wyłącznie
    na zdjęciach z parallaxem + pętle parallaxu „najpierw odczyty, potem
    zapisy". `freeze.css` dostał regułę stanu końcowego `.in`. Kontrakt
    `tests/e2e/motion-perf.spec.ts` (m.in. zacięcie 1 s w chwili startu).
    Rysowany diagram `/tradycja-i-ekologia/` (`tradycja-motion.ts`) dalej
    na przejściach CSS — kandydat, gdyby klient zgłosił skok.
  - Bramki 2026-12-03: format/lint/typecheck/unit 135/e2e 970 passed —
    7 czerwonych to wyłącznie smoke produkcyjne (301 + `/api/kontakt`).
  - **ZASIĘG BASELINE'ÓW (próg zerowy, darwin): 116 ze 142 zrzutów na
    KAŻDEJ trasie** — menu („Zespół", „Oferta") siedzi w pasku i stopce
    każdej strony, a treść `/`, `/ekipa-eha/`, `/oferta/` zmieniła się
    w całości (`*-full` z innym wymiarem dokumentu). Przy dzisiejszych
    progach **83 czerwone + 33 „zielone, ale nieaktualne"** (stare etykiety
    menu pod progiem: `kontakt-top` desktop ~900 px, `*-full` tras bez
    zmian treści 1–4 tys. px, `work-detail-*` 1920 20 px — pasek widoczny
    przez zasłonę); bez zmian 26 (mobilne `*-top` i zrzuty detalu
    — pasek mobile nie ma etykiet menu). Stąd regeneracja **`mode=all` dla całego
    `tests/visual`** (linux workflow → darwin `--update-snapshots=all`
    na końcu); zrzuty bez zmian przepisują się do identycznych bajtów.
  - **Bot-commit linux ruszył 118 plików = 116 + 2 × `work-index-top`
    (webkit SE/14)** — NIE intruzi, tylko spłata błędu: stare baseline'y
    linux od 4.3 utrwalały NIENARYSOWANĄ rycinę domku w nagłówku
    `/realizacje/` (jedno zwarte pole y 172–315 przy prawej krawędzi;
    darwin i nowy linux — narysowana). Przyczyna = luka z lekcji 3
    (2026-09-12) w `work-motion.ts`: `drop()` bez gałęzi
    `animationName === "none"` i wołane PRZED `.in` — gdy freeze.css
    zdąży przed wejściem ryciny, animacja nie startuje i maska zostaje
    w stanie startowym. Poprawka przeniesiona (odtworzone: bez niej
    rycina zamaskowana w obu kolejnościach wstrzyknięcia freeze.css na
    trzech profilach, z nią zawsze narysowana); renderu poza tym wyścigiem
    nie zmienia, więc workflow linux nie wymagał powtórki. Po tej sesji
    wszystkie trzy moduły ruchu z `drop()` mają tę gałąź
    (`tradycja-motion` jej nie potrzebuje — przejścia CSS).
  - Darwin (`--update-snapshots=all`): przepisane DOKŁADNIE 116 plików
    z listy pomiaru, zero spoza niej. Przebieg kontrolny 141/142 —
    `kompetencje-full` webkit-iphone-14 czerwony w pełnym przebiegu
    (4506 px), zielony 3× w izolacji ⇒ flake (klasa
    `kompetencje-full-open` 14); dopisz do listy znanych.
  - CI na komplecie: 141/142 — `ekipa-top` webkit-iphone-se (182 px,
    obie próby): bot ZNÓW wyrenderował go ze SCHOWANĄ ryciną domów
    (pole y 454–555 przy prawej krawędzi), a CI i darwin — narysowaną.
    Zgodnie z zasadą znanego intruza baseline linux = bajty ACTUALA CI
    (run 47288860900, artefakt `playwright-report`). Zagadka workflow
    baseline'ów dalej otwarta mimo gałęzi `animationName` w content-motion.

## Dokumentacja

- Decyzje projektu (zapadłe — nie otwieraj na nowo):
  `docs/pracownia-eha-web-entrance-analysis.md` (E1–E14 + tabela §2).
- Instrukcja wykonawcza etapów: `docs/pracownia-eha-web-creation-process.md`
  (Część A: checklista; B: kroki; C: flow mediów klienta; D: backupy).
- Zadania cykliczne i świadomie odłożone: `docs/optional-todos.md`.
- Designy-referencje: `docs/design/README.md` + 8 plików HTML
  (breakpoint 1024 px, wzorce 390/1440; drugi próg 700 px w siatce
  realizacji).
