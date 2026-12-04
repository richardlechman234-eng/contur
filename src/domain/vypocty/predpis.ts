import type { Platba, Predpis, PolozkaPredpisu, TypZalohy, Zmluva } from '../typy'
import { NAZVY_ZALOH } from '../typy'
import { rozdielDni } from '../datumy'

/** Variabilný symbol: RRMM + 3-miestne číslo bytu, napr. 2612001 */
export function variabilnySymbol(mesiac: string, cisloBytu: string): string {
  const [r, m] = mesiac.split('-')
  return `${r.slice(2)}${m}${cisloBytu.padStart(3, '0').slice(-3)}`
}

export function zaokruhli(n: number): number {
  return Math.round(n * 100) / 100
}

/** Vytvorí mesačný predpis nájmu a záloh zo zmluvy. */
export function vytvorPredpis(
  zmluva: Pick<Zmluva, 'id' | 'bytId' | 'najomnikId' | 'najom' | 'zalohy' | 'splatnostDen'>,
  mesiac: string,
  cisloBytu: string,
): Predpis {
  const polozky: PolozkaPredpisu[] = [{ nazov: 'Nájomné', suma: zmluva.najom, typ: 'najom' }]
  for (const [typ, suma] of Object.entries(zmluva.zalohy) as [TypZalohy, number][]) {
    if (suma > 0) polozky.push({ nazov: `Záloha – ${NAZVY_ZALOH[typ]}`, suma, typ })
  }
  const [r, m] = mesiac.split('-').map(Number)
  const posledny = new Date(r, m, 0).getDate()
  const den = Math.min(Math.max(1, zmluva.splatnostDen), posledny)
  return {
    id: `pr-${zmluva.id}-${mesiac}`,
    zmluvaId: zmluva.id,
    bytId: zmluva.bytId,
    najomnikId: zmluva.najomnikId,
    mesiac,
    polozky,
    suma: zaokruhli(polozky.reduce((s, p) => s + p.suma, 0)),
    splatnost: `${mesiac}-${String(den).padStart(2, '0')}`,
    vs: variabilnySymbol(mesiac, cisloBytu),
  }
}

export type StavPredpisu =
  | { typ: 'zaplatene'; zaplatene: number }
  | { typ: 'ciastocne'; zaplatene: number; chyba: number; meskaDni: number }
  | { typ: 'caka'; zaplatene: 0; dniDoSplatnosti: number }
  | { typ: 'meska'; zaplatene: 0; meskaDni: number }

export function zaplatenePrePredpis(predpis: Predpis, platby: Platba[]): number {
  return zaokruhli(
    platby.filter((p) => p.predpisId === predpis.id).reduce((s, p) => s + p.suma, 0),
  )
}

export function stavPredpisu(predpis: Predpis, platby: Platba[], dnes: string): StavPredpisu {
  const zaplatene = zaplatenePrePredpis(predpis, platby)
  const poSplatnosti = rozdielDni(predpis.splatnost, dnes)
  if (zaplatene >= predpis.suma - 0.005) return { typ: 'zaplatene', zaplatene }
  if (zaplatene > 0)
    return {
      typ: 'ciastocne',
      zaplatene,
      chyba: zaokruhli(predpis.suma - zaplatene),
      meskaDni: Math.max(0, poSplatnosti),
    }
  if (poSplatnosti > 0) return { typ: 'meska', zaplatene: 0, meskaDni: poSplatnosti }
  return { typ: 'caka', zaplatene: 0, dniDoSplatnosti: -poSplatnosti }
}

/** Úrok z omeškania: suma × ročná sadzba × dni / 365 */
export function urokZOmeskania(suma: number, dniOmeskania: number, rocnaSadzbaPercent: number) {
  if (dniOmeskania <= 0 || suma <= 0) return 0
  return zaokruhli((suma * (rocnaSadzbaPercent / 100) * dniOmeskania) / 365)
}
