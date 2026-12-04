import type { KategoriaVydavku, Vydavok } from '../typy'
import { zaokruhli } from './predpis'

export interface DanovyPrehlad {
  rok: number
  prijmy: number
  vydavky: number
  vydavkyPodlaKategorii: Partial<Record<KategoriaVydavku, number>>
  oslobodene: number
  zdanitelnePrijmy: number
  uplatnitelneVydavky: number
  zakladDane: number
}

/**
 * Orientačný výpočet základu dane z prenájmu (fyzická osoba).
 * Zjednodušenie: výdavky sa uplatnia v pomere zdaniteľných príjmov k všetkým príjmom.
 * Pravidlá sú predpoklad na overenie, pozri config/pravne.ts.
 */
export function danovyPrehlad(
  rok: number,
  prijmy: number,
  vydavky: Vydavok[],
  oslobodenaSuma: number,
): DanovyPrehlad {
  const roka = vydavky.filter((v) => v.datum.startsWith(String(rok)))
  const vydavkyPodlaKategorii: Partial<Record<KategoriaVydavku, number>> = {}
  for (const v of roka)
    vydavkyPodlaKategorii[v.kategoria] = zaokruhli((vydavkyPodlaKategorii[v.kategoria] ?? 0) + v.suma)
  const vydavkySpolu = zaokruhli(roka.reduce((s, v) => s + v.suma, 0))
  const oslobodene = Math.min(prijmy, oslobodenaSuma)
  const zdanitelnePrijmy = zaokruhli(prijmy - oslobodene)
  const uplatnitelneVydavky =
    prijmy > 0 ? zaokruhli(vydavkySpolu * (zdanitelnePrijmy / prijmy)) : 0
  return {
    rok,
    prijmy: zaokruhli(prijmy),
    vydavky: vydavkySpolu,
    vydavkyPodlaKategorii,
    oslobodene,
    zdanitelnePrijmy,
    uplatnitelneVydavky,
    zakladDane: Math.max(0, zaokruhli(zdanitelnePrijmy - uplatnitelneVydavky)),
  }
}

/** Ročný výnos bytu = čistý ročný príjem / kúpna cena */
export function vynosBytu(cistyRocnyPrijem: number, cenaKupy: number): number {
  return cenaKupy > 0 ? cistyRocnyPrijem / cenaKupy : 0
}
