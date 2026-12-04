import type { Databaza } from '../domain/typy'
import { pridajDni } from '../domain/datumy'
import { stavPredpisu } from '../domain/vypocty/predpis'
import { noveId } from '../domain/id'
import { textPripomienky } from './texty'

/**
 * Simulácia automatických pripomienok (v deme sa nič neodosiela, len zapíše do histórie).
 * „X dní pred splatnosťou“ a „Y dní po splatnosti“ podľa Nastavení. Každá sa pošle raz.
 */
export function spustiAutomatiku(db: Databaza, dnes: string): number {
  const n = db.nastavenia
  let pocet = 0
  for (const p of db.predpisy) {
    if (!p.najomnikId) continue
    const stav = stavPredpisu(p, db.platby, dnes)
    if (stav.typ === 'zaplatene') continue
    const uz = (druh: 'pred' | 'po') => db.pripomienky.some((x) => x.predpisId === p.id && x.druh === druh)
    const denPred = pridajDni(p.splatnost, -n.dniPred)
    if (n.pripomienkaPredSplatnostou && stav.typ === 'caka' && dnes >= denPred && !uz('pred')) {
      db.pripomienky.push({ id: noveId('pp-'), predpisId: p.id, kanal: 'email', text: textPripomienky(db, p.id, 'email', dnes, 'pred-splatnostou'), cas: `${denPred}T08:00`, automaticka: true, druh: 'pred' })
      pocet++
    }
    const denPo = pridajDni(p.splatnost, n.dniPo)
    if (n.pripomienkaPoSplatnosti && stav.typ !== 'caka' && dnes >= denPo && !uz('po')) {
      db.pripomienky.push({ id: noveId('pp-'), predpisId: p.id, kanal: 'email', text: textPripomienky(db, p.id, 'email', denPo), cas: `${denPo}T08:00`, automaticka: true, druh: 'po' })
      pocet++
    }
  }
  return pocet
}
