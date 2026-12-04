import type { Platba, Predpis } from '../typy'
import { zaokruhli } from './predpis'

export interface RiadokVypisu {
  datum: string
  suma: number
  vs: string
  protistrana: string
  sprava: string
}

export interface VysledokParovania {
  sparovane: { riadok: RiadokVypisu; predpis: Predpis; presne: boolean }[]
  nesparovane: RiadokVypisu[]
}

/**
 * Páruje prichádzajúce platby s predpismi podľa variabilného symbolu.
 * Ak VS chýba alebo nesedí, skúsi jedinečnú zhodu sumy medzi nezaplatenými predpismi.
 * Odchádzajúce platby (záporné) ignoruje.
 */
export function sparujPlatby(
  riadky: RiadokVypisu[],
  predpisy: Predpis[],
  existujucePlatby: Platba[] = [],
): VysledokParovania {
  const zaplatene = new Map<string, number>()
  for (const p of existujucePlatby)
    if (p.predpisId) zaplatene.set(p.predpisId, (zaplatene.get(p.predpisId) ?? 0) + p.suma)

  const vysledok: VysledokParovania = { sparovane: [], nesparovane: [] }
  for (const riadok of riadky) {
    if (riadok.suma <= 0) continue
    const vs = riadok.vs.replace(/^0+/, '')
    let predpis = vs ? predpisy.find((p) => p.vs.replace(/^0+/, '') === vs) : undefined
    if (!predpis) {
      const kandidati = predpisy.filter(
        (p) =>
          Math.abs(p.suma - riadok.suma) < 0.005 && (zaplatene.get(p.id) ?? 0) < p.suma - 0.005,
      )
      if (kandidati.length === 1) predpis = kandidati[0]
    }
    if (predpis) {
      const uz = zaplatene.get(predpis.id) ?? 0
      zaplatene.set(predpis.id, zaokruhli(uz + riadok.suma))
      vysledok.sparovane.push({
        riadok,
        predpis,
        presne: Math.abs(predpis.suma - uz - riadok.suma) < 0.005,
      })
    } else {
      vysledok.nesparovane.push(riadok)
    }
  }
  return vysledok
}

/** Načíta CSV výpis. Oddeľovač ; alebo , . Desatinná čiarka aj bodka. Dátum D.M.RRRR alebo RRRR-MM-DD. */
export function nacitajCsv(text: string): { riadky: RiadokVypisu[]; chyby: string[] } {
  const chyby: string[] = []
  const riadky: RiadokVypisu[] = []
  const lines = text.replace(/^FEFF/, '').split(/\r?\n/).filter((l) => l.trim())
  if (lines.length === 0) return { riadky, chyby: ['Súbor je prázdny.'] }
  const oddelovac = lines[0].includes(';') ? ';' : ','
  const hlavicka = lines[0].toLowerCase().split(oddelovac).map((h) => h.trim().replace(/"/g, ''))
  const idx = (...mena: string[]) => hlavicka.findIndex((h) => mena.some((m) => h.includes(m)))
  const iDatum = idx('dátum', 'datum', 'date')
  const iSuma = idx('suma', 'čiastka', 'amount')
  const iVs = idx('vs', 'variabil')
  const iProti = idx('protistrana', 'odosielateľ', 'platiteľ', 'názov')
  const iSprava = idx('správa', 'sprava', 'poznámka', 'popis')
  if (iDatum < 0 || iSuma < 0) {
    return { riadky, chyby: ['Chýba stĺpec „Dátum“ alebo „Suma“ v prvom riadku.'] }
  }
  lines.slice(1).forEach((line, i) => {
    const bunky = line.split(oddelovac).map((b) => b.trim().replace(/^"|"$/g, ''))
    const suma = Number(bunky[iSuma]?.replace(/\s/g, '').replace(',', '.'))
    const d = bunky[iDatum] ?? ''
    let datum = d
    const m = d.match(/^(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4})$/)
    if (m) datum = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datum) || Number.isNaN(suma)) {
      chyby.push(`Riadok ${i + 2}: nedá sa prečítať dátum alebo suma.`)
      return
    }
    riadky.push({
      datum,
      suma,
      vs: iVs >= 0 ? (bunky[iVs] ?? '').replace(/\D/g, '') : '',
      protistrana: iProti >= 0 ? (bunky[iProti] ?? '') : '',
      sprava: iSprava >= 0 ? (bunky[iSprava] ?? '') : '',
    })
  })
  return { riadky, chyby }
}

/**
 * Rozdelí jednu platbu na viac predpisov (napr. nájomník zaplatil naraz za 2 mesiace).
 * Predpisy sa plnia od najstaršieho. Čo zvýši, vráti ako `zvysok`.
 */
export function rozdelPlatbu(suma: number, predpisy: Predpis[], platby: Platba[]) {
  const casti: { predpisId: string; suma: number }[] = []
  let zostava = zaokruhli(suma)
  for (const p of [...predpisy].sort((a, b) => a.mesiac.localeCompare(b.mesiac))) {
    if (zostava <= 0) break
    const uz = platby.filter((x) => x.predpisId === p.id).reduce((s, x) => s + x.suma, 0)
    const chyba = zaokruhli(p.suma - uz)
    if (chyba <= 0) continue
    const cast = Math.min(chyba, zostava)
    casti.push({ predpisId: p.id, suma: zaokruhli(cast) })
    zostava = zaokruhli(zostava - cast)
  }
  return { casti, zvysok: zostava }
}
