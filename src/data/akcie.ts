/** Zložitejšie zmeny dát, ktoré sa týkajú viacerých záznamov naraz. */
import type { Databaza, Podpis } from '../domain/typy'
import { mesiacZ, posunMesiac, teraz } from '../domain/datumy'
import { vytvorPredpis } from '../domain/vypocty/predpis'
import { noveId } from '../domain/id'

/**
 * Podpis zmluvy. Keď podpíšu obe strany: zmluva platí, vznikne nájomník,
 * byt sa obsadí, inzerát sa vypne, uchádzač je „vybraný“ a vytvorí sa prvý predpis.
 */
export function podpisZmluvu(d: Databaza, zmluvaId: string, podpis: Podpis, dnes: string): boolean {
  const z = d.zmluvy.find((x) => x.id === zmluvaId)
  if (!z || z.stav !== 'navrh') return false
  z.podpisy = z.podpisy.filter((p) => p.kto !== podpis.kto).concat(podpis)
  const dok = d.dokumenty.find((x) => x.zmluvaId === z.id && x.typ === 'zmluva')
  if (dok) dok.podpisy = z.podpisy
  if (!(z.podpisy.some((p) => p.kto === 'prenajimatel') && z.podpisy.some((p) => p.kto === 'najomnik'))) return false

  z.stav = 'podpisana'
  const byt = d.byty.find((b) => b.id === z.bytId)
  for (const stary of d.najomnici.filter((n) => n.bytId === z.bytId && n.aktivny)) stary.aktivny = false
  const najomnikId = noveId('n-')
  const priezvisko = z.najomnikMeno.trim().split(/\s+/).pop() ?? ''
  d.najomnici.push({
    id: najomnikId,
    bytId: z.bytId,
    meno: z.najomnikMeno,
    oslovenie: /á$/.test(priezvisko) ? `Pani ${priezvisko}` : `Pán ${priezvisko}`,
    email: z.najomnikEmail,
    telefon: z.najomnikTelefon,
    datumNarodenia: z.najomnikDatumNarodenia,
    zmluvaId: z.id,
    od: z.od,
    do: z.do,
    aktivny: true,
  })
  z.najomnikId = najomnikId
  if (byt) {
    byt.najom = z.najom
    byt.zalohy = { ...z.zalohy }
    byt.volnyOd = undefined
    if (byt.inzerat) byt.inzerat.aktivny = false
  }
  if (z.uchadzacId) {
    const u = d.uchadzaci.find((x) => x.id === z.uchadzacId)
    if (u) u.stav = 'vybrany'
  }
  // predpisy od začiatku nájmu po aktuálny mesiac (aspoň prvý)
  let m = mesiacZ(z.od)
  const koniec = mesiacZ(dnes) > m ? mesiacZ(dnes) : m
  while (m <= koniec) {
    if (!d.predpisy.some((p) => p.zmluvaId === z.id && p.mesiac === m)) d.predpisy.push(vytvorPredpis(z, m, byt?.cislo ?? '000'))
    m = posunMesiac(m, 1)
  }
  d.aktivity.unshift({ id: noveId('a-'), kto: 'Nájomko', akcia: `Zmluva s nájomníkom ${z.najomnikMeno} je podpísaná oboma stranami. Vznikol predpis platieb.`, cas: teraz() })
  return true
}
