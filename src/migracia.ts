/**
 * Migrácia po premenovaní appky z „Contur“ na „Nájomko“.
 * Staré dáta v localStorage (kľúče „contur-…“) presunie pod nové kľúče „najomko-…“,
 * aby sa existujúce demo dáta nestratili. Musí sa spustiť pred načítaním stavu (prvý import v main.tsx).
 */
export const STARE_KLUCE: [stary: string, novy: string][] = [
  ['contur-demo-v1', 'najomko-demo-v1'],
  ['contur-ui', 'najomko-ui'],
  ['contur-info-sukromie', 'najomko-info-sukromie'],
  ['contur-prehliadka', 'najomko-prehliadka'],
]

export function migrujUlozisko(ls: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>) {
  for (const [stary, novy] of STARE_KLUCE) {
    const hodnota = ls.getItem(stary)
    if (hodnota === null) continue
    if (ls.getItem(novy) === null) {
      // v uložených záznamoch histórie aktivít bolo meno appky
      const upravena = stary === 'contur-demo-v1' ? hodnota.replace(/"kto":"Contur( \(automaticky\))?"/g, '"kto":"Nájomko$1"') : hodnota
      ls.setItem(novy, upravena)
    }
    ls.removeItem(stary)
  }
}

try {
  migrujUlozisko(localStorage)
} catch {
  /* úložisko nedostupné (súkromné okno) – nie je čo migrovať */
}
