/** Vysvetlenia odborných slov (ikona „?“). Jedna veta, bez žargónu. */
export const SLOVNIK = {
  predpis: 'Predpis je zoznam, koľko má nájomník v danom mesiaci zaplatiť: nájom a zálohy.',
  vs: 'Variabilný symbol (VS) je číslo platby, podľa ktorého spoznáte, kto a za ktorý mesiac platil.',
  paybysquare: 'PAY by square je slovenský QR kód na platby. Banka z neho sama vyplní účet, sumu aj VS.',
  zabezpeka: 'Zábezpeka (kaucia) je suma, ktorú nájomník zloží na začiatku. Vráti sa mu po skončení nájmu.',
  zalohy: 'Zálohy sú mesačné platby za energie a služby. Raz ročne sa porovnajú so skutočnými nákladmi.',
  vyuctovanie: 'Vyúčtovanie porovná zaplatené zálohy so skutočnými nákladmi za rok: vyjde preplatok alebo nedoplatok.',
  pomer: 'Pomer nájmu k príjmu ukazuje, akú časť príjmu zaplatí uchádzač za bývanie. Do 33 % je to bezpečné.',
} as const

export type Pojem = keyof typeof SLOVNIK
