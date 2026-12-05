# Nájomko – kontext projektu a plán

_Stav k 5. 12. 2026. Tento text vlož na začiatok nového chatu, alebo ho ulož do repa ako `CLAUDE.md` (Claude Code si ho potom načíta sám pri každom spustení a nemusíš ho vkladať znova)._

---

## KONTEXT (skopíruj celé do nového chatu / Claude Code)

Robím **Nájomko** – slovenskú webovú appku pre malých prenajímateľov (1–10 bytov), neskôr aj Česko. Inšpirácia: americký TurboTenant a Landager, ale nekopírujem ich vzhľad ani texty.

**Kto som a ako pracujem**
- Volám sa Dominik, píšem po slovensky, odpovedaj po slovensky, stručne a jednoducho.
- Appku staviam sám cez Claude Code. Nie som programátor, vysvetľuj kroky po jednom.
- Šetrím kredity: rob len to, o čo žiadam, nečítaj zbytočne celé repo, nevypisuj celé súbory, ak sa mení pár riadkov.

**Technika**
- React + Vite + TypeScript + Tailwind.
- Repo: `richardlechman234-eng/najomko` (predtým `contur`). Nasadenie: GitHub Pages cez GitHub Actions.
- Doména: **najomko.sk** (kúpená na Websupporte, DNS nasmerované na GitHub Pages, custom domain nastavená v Settings > Pages).
- Vite `base` musí byť `'/'` (kvôli vlastnej doméne).
- Zatiaľ len demo: všetko beží v prehliadači, dáta v `localStorage`, žiadny server, žiadne prihlásenie naozaj.
- Mobile-first, ale musí fungovať aj na počítači. Len slovenčina.
- Žiadne cookies ani trackery, preto žiadny cookie banner (len informačný pásik).

**Dizajn**
- Biela, bridlicovo sivá (slate), tehlová `#C2410C`, šalviová zelená (sage). Písmo Manrope + Inter.
- Nepoužívať: navy/tyrkysová/fialová (TurboTenant), tmavá + zlatá so serifom (Landager).
- Úvodná stránka začína voľbou „Kto ste?“: **Prenajímam byt** / **Bývam v nájme**.
- Merítko: obyčajný človek, čo príde prvýkrát, musí hneď pochopiť, čo to je. Jednoducho, jasne, bez žargónu.

**Čo appka robí (demo)**
- Prenajímateľ: byty, nájomníci, zmluvy, platby nájmu a záloh, opravy/poruchy, pripomienky (splatnosť, koniec zmluvy, odpočty energií).
- Nájomník: vidí svoj nájom, platby, nahlási poruchu.
- Cenová hypotéza: 0 € / 4,90 € / 9,90 € mesačne podľa počtu bytov.

**Nápad na neskôr**
- Inzeráty / sekcia pre ľudí, čo hľadajú byt.

---

## KDE SME (hotové)

1. Nápad vybraný: appka pre malých prenajímateľov na SK.
2. Prieskum konkurencie (TurboTenant, Landager) – ceny, funkcie, dizajn.
3. Názov **Nájomko** (overené: žiadna zhodná ochranná známka v SK/CZ/EÚ, žiadna firma ani appka s týmto menom).
4. Demo postavené cez Claude Code a nasadené na GitHub Pages.
5. Kúpená doména najomko.sk, DNS nastavené, GitHub vidí doménu (DNS check OK).

## ČO TREBA SPRAVIŤ TERAZ (v tomto poradí)

1. **Vite base na `'/'`** – povedz Claude Code: _„V `vite.config.ts` nastav `base: '/'`, commitni a pushni.“_ Počkaj, kým v GitHube (záložka Actions) dobehne nasadenie na zeleno.
2. **Zapnúť HTTPS** – GitHub > repo > Settings > Pages > zaškrtni **Enforce HTTPS**. Ak je políčko sivé, certifikát sa ešte vydáva (zvyčajne do 1 hodiny, max. 24 h). Skús neskôr.
3. **Otestovať** – otvor https://najomko.sk na mobile aj počítači. Skontroluj, či sa načítajú obrázky, prechody medzi stránkami a obnova stránky (F5) na podstránke.
   - Ak F5 na podstránke ukáže 404: povedz Claude Code, nech pridá `404.html` presmerovanie pre GitHub Pages (alebo prejde na HashRouter).
4. **Premenovanie Contur > Nájomko** – skontroluj, či nikde v appke neostalo „Contur“ (názov, logo, titulok karty, `index.html`, `package.json`, texty).
5. **Zabezpečiť Instagram @najomko.sk** – zaregistruj ho skôr, než ho niekto zoberie (ešte bol voľný).
6. **Zvážiť najomko.cz** – ak si ju ešte nekúpil, kúp ju, keď sa plánuje Česko (bola voľná).

## ĎALŠIE KROKY (keď je demo na doméne)

7. **Prejsť demo očami nového človeka** – poprosiť 2–3 známych (ideálne 1 prenajímateľ) nech to skúsia na mobile. Zapísať, kde sa zasekli.
8. **Opraviť, čo ich mätie** – len to najdôležitejšie, nie nové funkcie.
9. **Jednoduchá úvodná stránka s e-mailom** („Daj mi vedieť, keď to spustíte“) – zistíme, či je záujem. Pozor: zbieranie e-mailov = GDPR, potrebuje krátke info o spracovaní údajov.
10. **Rozhodnúť o skutočnom spustení** – prihlasovanie, databáza (napr. Supabase), platby, zálohy dát. Toto je veľký krok, robiť až keď je záujem overený.
11. **Neskôr:** Česko (najomko.cz, čeština), sekcia s inzerátmi pre hľadajúcich byt.

---

## TIPY NA ŠETRENIE KREDITOV

- Ulož tento text do repa ako `CLAUDE.md`. Claude Code ho číta automaticky, nemusíš vysvetľovať projekt znova.
- Na každú väčšiu vec si otvor **nový chat**. Dlhý chat stojí viac, lebo sa celá história posiela znova.
- Zadávaj úlohy presne: _ktorý súbor, čo zmeniť, ako to má vyzerať_. Nie „pozri appku a vylepši ju“.
- Po dokončení kroku si tu zaškrtni, čo je hotové, a v novom chate napíš len: _„Pokračujeme bodom X z CLAUDE.md.“_
