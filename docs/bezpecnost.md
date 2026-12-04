# Bezpečnosť a GDPR – plán pre ostrú verziu

Toto je plán, nie hotová implementácia. Demo nemá server ani databázu.

## Úlohy podľa GDPR
- **Prenajímateľ** je prevádzkovateľ osobných údajov nájomníkov a uchádzačov.
- **Nájomko** je sprostredkovateľ. S každým prenajímateľom uzavrie zmluvu o spracúvaní osobných údajov (čl. 28 GDPR), súčasťou registrácie.
- Zoznam ďalších spracovateľov (hosting, e-mail, SMS) bude verejný a aktuálny.

## Infraštruktúra
- Hosting aj databáza v EÚ (napr. Supabase v regióne EÚ).
- Šifrovanie pri prenose (HTTPS, HSTS) aj v databáze. Citlivé polia (príjem, dátum narodenia, kontakty) dodatočne šifrované na úrovni stĺpca.
- Row Level Security: prenajímateľ vidí len svoje údaje, nájomník len svoju zmluvu, predpisy, poruchy a dokumenty.
- Denné šifrované zálohy, test obnovy aspoň raz za štvrťrok.

## Prihlásenie
- Heslá hashované (bcrypt/argon2) poskytovateľom autentifikácie, alebo prihlásenie odkazom v e-maile.
- Dvojfázové overenie (TOTP) pre prenajímateľov a tím.
- Krátke relácie, odhlásenie po nečinnosti, obmedzenie počtu pokusov.
- Tím (plán Plus): roly vlastník, spolumajiteľ, správca s obmedzenými právami.

## Audit
- Nemenný audit log (kto, čo, kedy), len pridávanie, bez mazania a úprav.

## Retenčné lehoty
- Neúspešní uchádzači: automatické vymazanie po 6 mesiacoch (v deme už funguje).
- Ukončené nájmy: účtovné a daňové doklady podľa zákonných lehôt (overiť s účtovníkom), ostatné údaje vymazať po skončení nájmu a vyrovnaní.
- Vymazanie účtu: všetky údaje do 30 dní, zálohy po uplynutí ich cyklu.

## Minimalizácia údajov
- Žiadne rodné čísla ani kópie dokladov totožnosti. Totožnosť sa overuje osobne pri podpise.
- Fotky (doklady, merače, poruchy) zmenšené a bez metadát o polohe.

## Cookies a analytika
- Len nevyhnutné cookies (prihlásenie). Bez reklamných a analytických sledovačov.
- Demo teraz zobrazuje len informačný pruh („Nepoužívame cookies na sledovanie ani reklamu“), nie lištu so súhlasom, lebo nie je k čomu súhlasiť.
- **Ak niekedy pribudne analytika alebo iné nie nevyhnutné cookies, treba pridať lištu so súhlasom, kde „Odmietnuť“ je rovnako výrazné ako „Prijať“** (rovnaká veľkosť, farba aj poloha), bez predzaškrtnutých možností, a súhlas sa dá kedykoľvek odvolať v „Nastaveniach súkromia“.
- Zoznam úložísk prehliadača je v `src/config/ulozisko.ts` a zobrazuje sa na stránke Cookies. Pri každej novej položke ho treba doplniť.

## Platby
- Len PAY by square na účet prenajímateľa. Nájomko peniaze nedrží ani nepreposiela (inak by potreboval licenciu NBS).
- Import výpisu len zo súboru, ktorý nahrá prenajímateľ. Žiadne prístupy do internet bankingu.

## Pred spustením
- Bezpečnostný audit a penetračný test.
- Právna kontrola zmlúv, podmienok, informácií o spracúvaní a hodnôt v `src/config/pravne.ts`.
- Hlavičky: Content-Security-Policy, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.
