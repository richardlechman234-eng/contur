/** Formátovanie podľa slovenských zvyklostí. */
const NBSP = ' '

/** 1250 → "1 250,00 €" */
export function eur(suma: number, desatinne = 2): string {
  const zaporne = suma < 0
  const [cele, des] = Math.abs(suma).toFixed(desatinne).split('.')
  const skupiny = cele.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
  return `${zaporne ? '−' : ''}${skupiny}${des ? ',' + des : ''}${NBSP}€`
}

/** "2026-12-04" → "4. 12. 2026" */
export function datum(iso: string | undefined): string {
  if (!iso) return '—'
  const [r, m, d] = iso.slice(0, 10).split('-').map(Number)
  return `${d}.${NBSP}${m}.${NBSP}${r}`
}

/** "2026-12-04T09:30" → "4. 12. 2026, 9:30" */
export function datumCas(iso: string): string {
  const cas = iso.slice(11, 16)
  return cas ? `${datum(iso)}, ${cas.replace(/^0/, '')}` : datum(iso)
}

const MESIACE = [
  'január', 'február', 'marec', 'apríl', 'máj', 'jún',
  'júl', 'august', 'september', 'október', 'november', 'december',
]
/** "2026-12" → "december 2026" */
export function mesiac(rrrrmm: string): string {
  const [r, m] = rrrrmm.split('-').map(Number)
  return `${MESIACE[m - 1]} ${r}`
}
export function mesiacKratko(rrrrmm: string): string {
  const [, m] = rrrrmm.split('-').map(Number)
  return MESIACE[m - 1].slice(0, 3)
}

/** Percento so slovenskou čiarkou: 0.3125 → "31,3 %" */
export function percento(podiel: number, desatinne = 1): string {
  return `${(podiel * 100).toFixed(desatinne).replace('.', ',')}${NBSP}%`
}

/** IBAN v skupinách po 4 znakoch */
export function ibanFormat(iban: string): string {
  return iban.replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim()
}

/** Správny tvar podľa počtu: 1 deň, 2 dni, 5 dní */
export function sklonuj(n: number, jeden: string, dva: string, pat: string): string {
  const a = Math.abs(n)
  if (a === 1) return `${n} ${jeden}`
  if (a >= 2 && a <= 4) return `${n} ${dva}`
  return `${n} ${pat}`
}
export const dni = (n: number) => sklonuj(n, 'deň', 'dni', 'dní')

/** Číslo zo vstupu používateľa: "1 250,50" → 1250.5. Neplatné → NaN. */
export function cislo(vstup: string): number {
  const s = vstup.replace(/[\s €]/g, '').replace(',', '.')
  return s === '' ? NaN : Number(s)
}
