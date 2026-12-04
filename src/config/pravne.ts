/**
 * PRÁVNE A DAŇOVÉ PARAMETRE
 * ⚠ Všetky hodnoty tu sú PREDPOKLAD na overenie advokátom alebo daňovým poradcom.
 * Nie sú to overené fakty. Pred ostrou verziou každú hodnotu skontrolujte
 * podľa aktuálneho znenia predpisov a doplňte zdroj.
 */
export const PRAVNE = {
  upozornenieVzor: 'Vzorový text. Pred použitím ho dajte skontrolovať advokátovi.',

  typyNajmu: {
    oz: {
      nazov: 'Nájom bytu podľa Občianskeho zákonníka',
      predpis: 'zákon č. 40/1964 Zb. Občiansky zákonník (ustanovenia o nájme bytu)', // OVERIŤ presné paragrafy
      // OVERIŤ: zákonný strop zábezpeky (násobok mesačného nájomného)
      stropZabezpekyMesiacov: 3,
    },
    kratkodoby: {
      nazov: 'Krátkodobý nájom bytu',
      predpis: 'zákon č. 98/2014 Z. z. o krátkodobom nájme bytu', // OVERIŤ
      // OVERIŤ: zákonný strop zábezpeky (násobok mesačného nájomného)
      stropZabezpekyMesiacov: 6,
      // OVERIŤ: maximálna doba krátkodobého nájmu v rokoch
      maxDobaRokov: 2,
    },
  },

  // OVERIŤ: sadzba úroku z omeškania sa odvíja od základnej úrokovej sadzby ECB
  // (nariadenie vlády č. 87/1995 Z. z.). Prenajímateľ ju môže v nastaveniach zmeniť.
  urokZOmeskaniaPredvolenyPercent: 9.5,

  dane: {
    // OVERIŤ: oslobodená suma príjmov z prenájmu pre fyzickú osobu za rok (zákon č. 595/2003 Z. z.)
    oslobodenaSumaRocne: 500,
    // OVERIŤ: pri príjmoch z prenájmu nemožno uplatniť paušálne výdavky, len preukázateľné
    poznamky: [
      'Príjmy z prenájmu sa zdaňujú v daňovom priznaní typu B (fyzická osoba).',
      'Ročne je oslobodená určitá suma príjmov z prenájmu; ak príjmy prekročia hranicu, zdaňuje sa len časť nad ňou.',
      'Výdavky sa uplatňujú v pomere, v akom oslobodená suma znižuje príjmy.',
      'Zálohy za služby, ktoré prenajímateľ len prepúšťa dodávateľom, posúďte s účtovníkom.',
    ],
  },

  // Retencia údajov
  vymazatNeuspesnychUchadzacovPoMesiacoch: 6,

  verejneRegistre: [
    { nazov: 'Register úpadcov (Ministerstvo spravodlivosti SR)', url: 'https://www.justice.sk' }, // OVERIŤ priamy odkaz
    { nazov: 'Centrálny register exekúcií (Notárska komora SR)', url: 'https://www.notar.sk' }, // OVERIŤ priamy odkaz
  ],
}

export type TypNajmu = keyof typeof PRAVNE.typyNajmu
