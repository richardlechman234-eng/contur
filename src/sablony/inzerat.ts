/**
 * Generátor textu inzerátu – zatiaľ šablóny, bez AI.
 * Neskôr sa sem dá napojiť AI: funkcia generujInzerat má rovnaký vstup aj výstup.
 */
import type { Byt, Inzerat } from '../domain/typy'
import { eur, datum } from '../domain/format'

export type VariantInzeratu = 'vecny' | 'priatelsky' | 'kratky'
export type Portal = 'nehnutelnosti' | 'bazos' | 'facebook'

const ZVIERATA = { ano: 'Domáce zvieratá vítané.', nie: 'Bez domácich zvierat.', dohodou: 'Zvieratá po dohode.' }

function zaklad(byt: Byt, inz: Inzerat) {
  const zalohy = Object.values(byt.zalohy).reduce((s, v) => s + (v ?? 0), 0)
  return {
    izby: `${byt.izby}-izbový byt`,
    lokalita: byt.mesto,
    vymera: `${byt.vymera} m²`,
    poschodie: `${byt.poschodie}. poschodie`,
    najom: eur(byt.najom, 0),
    energie: eur(inz.energieOdhad || zalohy, 0),
    zabezpeka: eur(inz.zabezpeka, 0),
    od: inz.dostupnyOd ? datum(inz.dostupnyOd) : 'ihneď',
    zvierata: ZVIERATA[inz.zvierata],
    fajcenie: inz.fajcenie === 'nie' ? 'Nefajčiarsky byt.' : 'Fajčenie povolené.',
  }
}

export function generujInzerat(byt: Byt, inz: Inzerat, variant: VariantInzeratu): string {
  const z = zaklad(byt, inz)
  if (variant === 'kratky')
    return `${z.izby}, ${z.lokalita}, ${z.vymera}. Nájom ${z.najom} + energie ${z.energie}. Zábezpeka ${z.zabezpeka}. Voľný od ${z.od}. ${z.zvierata} ${z.fajcenie}`
  if (variant === 'priatelsky')
    return `Hľadáme nového nájomníka do nášho bytu v lokalite ${z.lokalita}.\n\n${inz.popis}\n\nByt má ${z.vymera} a je na ${z.poschodie}. Mesačne zaplatíte ${z.najom} nájom a približne ${z.energie} za energie a služby. Pri podpise zmluvy je zábezpeka ${z.zabezpeka}.\n\nSťahovať sa môžete od ${z.od}. ${z.zvierata} ${z.fajcenie}\n\nNapíšte nám a dohodneme si obhliadku.`
  return `${inz.nadpis}\n\n${inz.popis}\n\nZákladné údaje:\n• ${z.izby}, ${z.vymera}, ${z.poschodie}\n• Energetická trieda ${byt.energetickaTrieda}\n• Nájomné: ${z.najom} mesačne\n• Energie a služby: cca ${z.energie} mesačne\n• Zábezpeka: ${z.zabezpeka}\n• Voľný od: ${z.od}\n• ${z.zvierata}\n• ${z.fajcenie}\n\nObhliadka po dohode.`
}

/** Úprava pre konkrétny portál: dĺžka a formát. */
export const PORTALY: Record<Portal, { nazov: string; maxZnakov: number; variant: VariantInzeratu }> = {
  nehnutelnosti: { nazov: 'Nehnuteľnosti.sk', maxZnakov: 4000, variant: 'vecny' },
  bazos: { nazov: 'Bazoš', maxZnakov: 900, variant: 'kratky' },
  facebook: { nazov: 'Facebook', maxZnakov: 1500, variant: 'priatelsky' },
}

export function textPrePortal(byt: Byt, inz: Inzerat, portal: Portal, odkaz: string): string {
  const p = PORTALY[portal]
  let text = generujInzerat(byt, inz, p.variant)
  if (portal === 'facebook') text += `\n\nFotky a prihláška: ${odkaz}`
  if (portal === 'bazos') text = text.replace(/\n+/g, ' ')
  if (portal === 'nehnutelnosti') text += `\n\nPrihláška a výber termínu obhliadky: ${odkaz}`
  return text.length > p.maxZnakov ? text.slice(0, p.maxZnakov - 1) + '…' : text
}

export const KONTROLNY_ZOZNAM_INZERATU = [
  { id: 'cena', text: 'Výška nájmu' },
  { id: 'energie', text: 'Odhad energií a služieb' },
  { id: 'zabezpeka', text: 'Zábezpeka' },
  { id: 'dostupnost', text: 'Od kedy je byt voľný' },
  { id: 'zvierata', text: 'Domáce zvieratá' },
  { id: 'fajcenie', text: 'Fajčenie' },
] as const
