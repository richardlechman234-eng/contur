/**
 * CENNÍK NÁJOMKO
 * Ceny sú hypotéza. Zmeňte ich tu – stránka Cenník a nastavenia sa prispôsobia samé.
 * Nájomník za Nájomko nikdy neplatí.
 */
export interface Plan {
  id: 'zdarma' | 'start' | 'plus'
  nazov: string
  mesacne: number
  rocne: number
  maxBytov: number
  popis: string
  funkcie: string[]
}

export const PLANY: Plan[] = [
  {
    id: 'zdarma',
    nazov: 'Zdarma',
    mesacne: 0,
    rocne: 0,
    maxBytov: 1,
    popis: 'Na vyskúšanie s jedným bytom.',
    funkcie: ['1 byt', 'Všetky základné funkcie', 'QR platby PAY by square', '1 zmluva'],
  },
  {
    id: 'start',
    nazov: 'Štart',
    mesacne: 4.9,
    rocne: 49,
    maxBytov: 5,
    popis: 'Pre väčšinu prenajímateľov.',
    funkcie: [
      'Do 5 bytov',
      'Neobmedzené zmluvy a dokumenty',
      'Ročné vyúčtovanie energií',
      'Daňový prehľad',
    ],
  },
  {
    id: 'plus',
    nazov: 'Plus',
    mesacne: 9.9,
    rocne: 99,
    maxBytov: 20,
    popis: 'Keď to nerobíte sami.',
    funkcie: [
      'Do 20 bytov',
      'Všetko zo Štart',
      'Tím: spolumajiteľ, správca',
      'Import výpisu z banky',
      'Prioritná podpora',
    ],
  },
]

export const JEDNORAZOVE_SLUZBY = [
  { id: 'advokat', nazov: 'Zmluva skontrolovaná advokátom', cena: 29 },
  { id: 'vyuctovanie', nazov: 'Vyúčtovanie za vás', cena: 19 },
]
