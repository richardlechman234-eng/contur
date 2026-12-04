/**
 * Šablóny správ. Zástupné znaky v {zložených zátvorkách} sa nahradia údajmi.
 * Prenajímateľ si ich môže upraviť v Nastaveniach.
 */
export const SABLONY_SPRAV = [
  {
    id: 'pripomienka-email',
    nazov: 'Pripomienka nájmu – e-mail',
    text: 'Dobrý deň, {oslovenie},\n\nnájomné za {mesiac} vo výške {suma} bolo splatné {splatnost}. Zatiaľ sme ho neprijali (meškanie {dni}).\n\nProsím, uhraďte ho na účet {iban}, variabilný symbol {vs}. Ak ste už platili, správu prosím ignorujte.\n\nĎakujem,\n{prenajimatel}',
  },
  {
    id: 'pripomienka-sms',
    nazov: 'Pripomienka nájmu – SMS',
    text: 'Dobrý deň, nájom za {mesiac} ({suma}) bol splatný {splatnost}. Prosím o úhradu na {iban}, VS {vs}. Ďakujem, {prenajimatel}',
  },
  {
    id: 'pred-splatnostou',
    nazov: 'Upozornenie pred splatnosťou',
    text: 'Dobrý deň, {oslovenie}, pripomínam, že nájomné za {mesiac} ({suma}) je splatné {splatnost}. VS {vs}. Ďakujem, {prenajimatel}',
  },
  {
    id: 'pozvanka-obhliadka',
    nazov: 'Pozvánka na obhliadku',
    text: 'Dobrý deň, ďakujem za záujem o byt {byt}. Termín obhliadky si môžete vybrať tu: {odkaz}\n\nS pozdravom,\n{prenajimatel}',
  },
  {
    id: 'pozvanka-prihlaska',
    nazov: 'Pozvánka na prihlášku',
    text: 'Dobrý deň, ďakujem za obhliadku bytu {byt}. Ak máte záujem, vyplňte prosím krátku prihlášku: {odkaz}\n\nS pozdravom,\n{prenajimatel}',
  },
  {
    id: 'odmietnutie',
    nazov: 'Zdvorilé odmietnutie',
    text: 'Dobrý deň, ďakujem za Váš záujem o byt {byt} a za čas, ktorý ste venovali obhliadke. Tentoraz sme sa rozhodli pre iného nájomníka. Prajem Vám veľa šťastia pri hľadaní bývania.\n\nS pozdravom,\n{prenajimatel}',
  },
  {
    id: 'ziadost-odpocet',
    nazov: 'Žiadosť o odpočet meračov',
    text: 'Dobrý deň, {oslovenie}, blíži sa koniec roka. Prosím, zapíšte stavy meračov v aplikácii (aj s fotkou) do {datum}. Ďakujem, {prenajimatel}',
  },
]

export function vyplnSablonu(text: string, udaje: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (cele, kluc: string) => udaje[kluc] ?? cele)
}
