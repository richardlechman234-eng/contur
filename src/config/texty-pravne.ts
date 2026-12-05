/**
 * PRÁVNE TEXTY – NÁVRH, nutná právna kontrola.
 * Upravte ich tu. Zobrazujú sa na stránkach Podmienky, Ochrana osobných údajov a Cookies.
 */
export interface PravnyText {
  nadpis: string
  odseky: { nadpis?: string; text: string }[]
}

export const PRAVNE_TEXTY: Record<'podmienky' | 'sukromie' | 'cookies', PravnyText> = {
  podmienky: {
    nadpis: 'Podmienky používania',
    odseky: [
      { nadpis: 'Čo je Nájomko', text: 'Nájomko (webová adresa https://najomko.sk) je softvér pre prenajímateľov bytov. Pomáha s inzerátom, výberom nájomníka, zmluvami, platbami, vyúčtovaním a evidenciou. Nájomko nie je realitná kancelária ani platobná inštitúcia.' },
      { nadpis: 'Peniaze', text: 'Nájomko nikdy nedrží ani nepreposiela peniaze. Nájomník platí priamo na účet prenajímateľa. Nájomko len vytvorí platobné údaje a QR kód PAY by square.' },
      { nadpis: 'Vzorové dokumenty', text: 'Zmluvy a ďalšie dokumenty sú vzory. Za ich použitie a súlad so zákonom zodpovedá prenajímateľ. Odporúčame kontrolu advokátom.' },
      { nadpis: 'Platby za službu', text: 'Ceny plánov sú uvedené v cenníku. Plán možno kedykoľvek zrušiť. Nájomník za Nájomko neplatí.' },
      { nadpis: 'Zodpovednosť', text: '[Doplniť po právnej konzultácii: rozsah zodpovednosti, dostupnosť služby, riešenie sporov, rozhodné právo.]' },
    ],
  },
  sukromie: {
    nadpis: 'Ochrana osobných údajov',
    odseky: [
      { nadpis: 'Kto je kto', text: 'Prenajímateľ je prevádzkovateľ osobných údajov svojich nájomníkov a uchádzačov. Nájomko (najomko.sk) je sprostredkovateľ, ktorý údaje spracúva len podľa pokynov prenajímateľa, na základe zmluvy o spracúvaní osobných údajov (čl. 28 GDPR).' },
      { nadpis: 'Aké údaje', text: 'Meno, kontakt, dátum narodenia, údaje o domácnosti a príjme uvedené v prihláške, údaje o platbách a komunikácii. Nájomko nežiada rodné číslo ani kópie dokladov totožnosti.' },
      { nadpis: 'Ako dlho', text: 'Údaje neúspešných uchádzačov sa vymažú najneskôr po 6 mesiacoch. Údaje k nájmu sa uchovávajú počas nájmu a potom len po dobu, ktorú vyžadujú predpisy o účtovníctve a daniach.' },
      { nadpis: 'Kde', text: 'Údaje budú uložené na serveroch v Európskej únii, šifrované pri prenose aj uložení. [Doplniť konkrétnych spracovateľov.]' },
      { nadpis: 'Vaše práva', text: 'Máte právo na prístup k údajom, opravu, vymazanie, obmedzenie spracúvania, prenosnosť a námietku. Môžete podať sťažnosť na Úrad na ochranu osobných údajov SR. [Doplniť kontakt.]' },
      { nadpis: 'Demo verzia', text: 'Táto demo verzia neodosiela žiadne údaje. Všetko je uložené len vo vašom prehliadači a dá sa vymazať v Nastaveniach.' },
    ],
  },
  cookies: {
    nadpis: 'Cookies',
    odseky: [
      { text: 'Nájomko na adrese najomko.sk nepoužíva reklamné ani analytické cookies a nesleduje vás. Preto tu nie je cookie lišta.' },
      { nadpis: 'Nevyhnutné úložisko', text: 'Demo ukladá údaje do úložiska prehliadača (localStorage), aby si pamätalo vaše zmeny. Ostrá verzia bude používať len nevyhnutné cookies na prihlásenie.' },
      { nadpis: 'Ak sa to zmení', text: 'Ak by sme niekedy pridali analytiku, bude buď bez cookies, alebo s lištou, kde je „Odmietnuť“ rovnako výrazné ako „Prijať“.' },
    ],
  },
}
