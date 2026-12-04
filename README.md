# Contur – demo

Slovenská aplikácia pre malých prenajímateľov (1 až 20 bytov): inzerát, záujemcovia, prihlášky, zmluvy, QR platby PAY by square, údržba, vyúčtovanie a daňový prehľad. Táto verzia je **demo**: beží len v prehliadači a všetky údaje sú vymyslené a uložené v localStorage.

## Spustenie na počítači

Potrebujete [Node.js](https://nodejs.org) 22 alebo novší.

```bash
npm install
npm run dev
```

Otvorte adresu, ktorú vypíše terminál (napr. `http://localhost:5173/contur/`).

## Kontroly

| Príkaz | Čo robí |
|---|---|
| `npm test` | testy výpočtov (predpis, párovanie, vyúčtovanie, pomer nájmu k príjmu, PAY by square, dane) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run check` | všetko naraz + produkčný build |
| `npm run kontrola` | prejde všetky obrazovky na 360 a 1280 px: chyby v konzole, vodorovný posun, malé tlačidlá (beží `npm run dev`) |
| `npm run tok` | prejde celý tok od inzerátu po daňový prehľad (beží `npm run dev`) |
| `npm run snimky` | snímky obrazoviek do `qa/snimky` |

Kontroly v prehliadači používajú nainštalovaný Google Chrome.

## Nasadenie na GitHub Pages

1. Na GitHube vytvorte repozitár (napr. `contur`) a nahrajte doň kód (`git push`).
2. V repozitári otvorte **Settings → Pages** a v časti **Source** zvoľte **GitHub Actions**.
3. Každý push do vetvy `main` spustí workflow `.github/workflows/deploy.yml`: skontroluje kód, spustí testy, zostaví aplikáciu a nasadí ju.
4. Adresa bude `https://<váš-účet>.github.io/<názov-repozitára>/`.

Cesta (`base`) sa nastaví podľa názvu repozitára automaticky. Pri inom hostingu ju nastavíte premennou `VITE_BASE` (napr. `VITE_BASE=/ npm run build`).

Repozitár sa dá neskôr presunúť na iný účet cez **Settings → Transfer ownership**. Zmení sa len adresa stránky.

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

Údaje idú cez jedno rozhranie `ConturRepository` (`src/data/repository.ts`). Pre ostrú verziu stačí napísať napr. `SupabaseRepository` s rovnakými metódami a vymeniť ho v `src/store/databaza.ts`.

## Dôležité

- Contur peniaze nikdy nedrží ani nepreposiela. QR kód PAY by square vedie platbu priamo na účet prenajímateľa.
- V deme sa nič neodosiela (e-maily, SMS), nič sa nepripája k bankám ani portálom.
- IBAN v deme je **ukážkový**. Na skúšku QR kódu ho môžete naskenovať v bankovej aplikácii, ale platbu **neodosielajte**.
- Zmluvy a právne texty sú vzory. Pred použitím ich musí skontrolovať advokát.
