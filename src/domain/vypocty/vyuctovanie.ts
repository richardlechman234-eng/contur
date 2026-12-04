import type { NakladVyuctovania, Platba, Predpis, TypZalohy } from '../typy'
import { zaokruhli, zaplatenePrePredpis } from './predpis'

/**
 * Zaplatené zálohy podľa typu za rok. Platbu predpisu rozdelí pomerne medzi položky
 * (čiastočná platba sa rozdelí v rovnakom pomere ako predpis).
 */
export function zaplateneZalohy(
  predpisy: Predpis[],
  platby: Platba[],
): Partial<Record<TypZalohy, number>> {
  const vysledok: Partial<Record<TypZalohy, number>> = {}
  for (const p of predpisy) {
    const zaplatene = Math.min(zaplatenePrePredpis(p, platby), p.suma)
    if (zaplatene <= 0) continue
    const podiel = zaplatene / p.suma
    for (const pol of p.polozky) {
      if (pol.typ === 'najom') continue
      vysledok[pol.typ] = zaokruhli((vysledok[pol.typ] ?? 0) + pol.suma * podiel)
    }
  }
  return vysledok
}

export interface RiadokVyuctovania {
  typ: TypZalohy
  zalohy: number
  naklady: number
  rozdiel: number // kladné = preplatok nájomníka
}

export interface VysledokVyuctovania {
  riadky: RiadokVyuctovania[]
  zalohySpolu: number
  nakladySpolu: number
  vysledok: number // kladné = preplatok (vrátiť nájomníkovi), záporné = nedoplatok
  noveZalohyMesacne: Partial<Record<TypZalohy, number>>
}

/** Ročné vyúčtovanie. Nové zálohy = skutočné náklady / 12, zaokrúhlené nahor na celé eurá. */
export function vypocitajVyuctovanie(
  zalohy: Partial<Record<TypZalohy, number>>,
  naklady: NakladVyuctovania[],
): VysledokVyuctovania {
  const typy = new Set<TypZalohy>([
    ...(Object.keys(zalohy) as TypZalohy[]),
    ...naklady.map((n) => n.typ),
  ])
  const riadky: RiadokVyuctovania[] = []
  const noveZalohyMesacne: Partial<Record<TypZalohy, number>> = {}
  for (const typ of typy) {
    const z = zaokruhli(zalohy[typ] ?? 0)
    const n = zaokruhli(naklady.filter((x) => x.typ === typ).reduce((s, x) => s + x.suma, 0))
    riadky.push({ typ, zalohy: z, naklady: n, rozdiel: zaokruhli(z - n) })
    noveZalohyMesacne[typ] = Math.ceil(n / 12)
  }
  const zalohySpolu = zaokruhli(riadky.reduce((s, r) => s + r.zalohy, 0))
  const nakladySpolu = zaokruhli(riadky.reduce((s, r) => s + r.naklady, 0))
  return {
    riadky,
    zalohySpolu,
    nakladySpolu,
    vysledok: zaokruhli(zalohySpolu - nakladySpolu),
    noveZalohyMesacne,
  }
}
