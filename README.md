# Nájomko – demo

Slovenská aplikácia pre malých prenajímateľov (1 až 20 bytov): inzerát, záujemcovia, prihlášky, zmluvy, QR platby PAY by square, údržba, vyúčtovanie a daňový prehľad. Táto verzia je **demo**: beží len v prehliadači a všetky údaje sú vymyslené a uložené v localStorage.

## Čo je nové (december 2026)

- **Úvodná stránka:** výber „Kto ste?“ (prenajímateľ / nájomník), kratšia stránka, menu na mobile.
- **Súkromie:** informačný pruh namiesto cookie lišty, tabuľka úložísk na stránke Cookies, „Nastavenia súkromia“ v pätičke.
- **Orientácia:** navigácia v skupinách, prehliadka v 3 krokoch (spustíte znova v Nastaveniach → Zobrazenie a demo), vysvetlivky „?“ pri odborných slovách, prepínač prenajímateľ / nájomník.
- **Mobil:** Náklady po mesiacoch so súhrnom roka, Nastavenia po obrazovkách, kratšia história odpočtov.
- **Portál nájomníka:** suma za všetky dlžné mesiace s jedným QR, tlačidlo „Už som zaplatil“, nová stránka Zmluva a dokumenty (zmluva v skratke, zábezpeka, nahratie dokumentu, potvrdenia o platbách).
- **PDF:** skutočné stiahnutie PDF (html2canvas-pro + jsPDF), tlač ostáva ako druhá možnosť.
- **Demo dáta:** zosúladené dátumy, odpočty a sumy. Kontrolujú ich testy v `src/data/demoData.test.ts`.

## Spustenie na počítači

Potrebujete [Node.js](https://nodejs.org) 22 alebo novší.

```bash
npm install
npm run dev
```

Otvorte adresu, ktorú vypíše terminál (napr. `http://localhost:5173/`).

## Kontroly

| Príkaz | Čo robí |
|---|---|
| `npm test` | testy výpočtov a konzistencie demo dát |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run check` | všetko naraz + produkčný build |
| `npm run kontrola` | prejde všetky obrazovky na 360 a 1280 px: chyby v konzole, vodorovný posun, malé tlačidlá (beží `npm run dev`) |
| `npm run tok` | prejde celý tok od inzerátu po daňový prehľad (beží `npm run dev`) |
| `npm run snimky` | snímky obrazoviek do `qa/snimky` |

Kontroly v prehliadači používajú nainštalovaný Google Chrome.

## Nasadenie na GitHub Pages

Repozitár: `richardlechman234-eng/najomko`. Každý push do vetvy `main` spustí workflow `.github/workflows/deploy.yml`: skontroluje kód (TypeScript, ESLint, testy), zostaví aplikáciu a nasadí ju cez `actions/deploy-pages`. V **Settings → Pages → Source** musí byť zvolené **GitHub Actions**.

Aplikácia beží od koreňa domény (`base: '/'` vo `vite.config.ts`, adresy obrazoviek cez HashRouter, napr. `https://najomko.sk/#/app`).

## Doména

Adresa: **https://najomko.sk**

DNS záznamy u registrátora domény:

| Typ | Názov | Hodnota |
|---|---|---|
| A | `@` (najomko.sk) | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `richardlechman234-eng.github.io` |

Nastavenie v GitHube: repozitár → **Settings → Pages** → **Custom domain** = `najomko.sk` → **Save**. Keď GitHub overí DNS (môže to trvať až 24 hodín), zapnite **Enforce HTTPS**.

Súbor `public/CNAME` (obsah `najomko.sk`) je len záznam. Pri nasadení cez GitHub Actions berie GitHub doménu z nastavení repozitára, nie z tohto súboru.

Po prechode na doménu prestane fungovať stará adresa `https://richardlechman234-eng.github.io/najomko/`.

### Údaje v prehliadači po prechode na doménu

Úložisko prehliadača (localStorage) patrí vždy jednej doméne. Zmeny urobené v deme na starej adrese `richardlechman234-eng.github.io` sa na `najomko.sk` neprenesú. Na novej adrese sa automaticky načítajú čisté demo dáta. V deme je to v poriadku.

Kľúče úložiska sa volajú `najomko-…`. Aplikácia pri štarte jednorazovo presunie staré kľúče z čias názvu Contur (`contur-…`) pod nové názvy (`src/migracia.ts`, test `src/migracia.test.ts`). Ak existujú oba, platí nový a starý sa zmaže.

## Kde čo zmeniť

| Čo | Súbor |
|---|---|
| Ceny a plány | `src/config/ceny.ts` |
| Právne parametre (strop zábezpeky, úrok z omeškania, oslobodená suma, registre) – **na overenie** | `src/config/pravne.ts` |
| Texty Podmienky, Ochrana osobných údajov, Cookies (návrh) | `src/config/texty-pravne.ts` |
| Vzorové texty zmlúv a dokumentov | `src/sablony/dokumenty.ts` |
| Šablóny správ a pripomienok | `src/sablony/spravy.ts` (prenajímateľ ich mení aj v Nastaveniach) |
| Šablóny inzerátu | `src/sablony/inzerat.ts` |
| Demo dáta | `src/data/demoData.ts` |
| Farby a písma | `src/index.css` |
| Vysvetlivky „?“ | `src/config/slovnik.ts` |
| Zoznam úložísk prehliadača (stránka Cookies) | `src/config/ulozisko.ts` |

## Štruktúra

```
src/
  config/       ceny, právne parametre, právne texty
  domain/       dátový model (typy.ts) a výpočty s testami (vypocty/)
  data/         repository (rozhranie na údaje), localStorage, demo dáta, odvodené údaje
  store/        stav aplikácie (Zustand), upozornenia, nastavenia zobrazenia
  sablony/      texty dokumentov, správ a inzerátov
  components/   dizajnový systém a spoločné komponenty
  features/     obrazovky podľa modulov
```

Údaje idú cez jedno rozhranie `NajomkoRepository` (`src/data/repository.ts`). Pre ostrú verziu stačí napísať napr. `SupabaseRepository` s rovnakými metódami a vymeniť ho v `src/store/databaza.ts`.

## Dôležité

- Nájomko peniaze nikdy nedrží ani nepreposiela. QR kód PAY by square vedie platbu priamo na účet prenajímateľa.
- V deme sa nič neodosiela (e-maily, SMS), nič sa nepripája k bankám ani portálom.
- IBAN v deme je **ukážkový**. Na skúšku QR kódu ho môžete naskenovať v bankovej aplikácii, ale platbu **neodosielajte**.
- Zmluvy a právne texty sú vzory. Pred použitím ich musí skontrolovať advokát.
