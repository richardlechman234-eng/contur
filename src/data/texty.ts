import type { Databaza } from '../domain/typy'
import { vyplnSablonu } from '../sablony/spravy'
import { dni, eur, datum, mesiac, ibanFormat } from '../domain/format'
import { rozdielDni } from '../domain/datumy'

export function sablona(db: Databaza, id: string): string {
  return db.sablony.find((s) => s.id === id)?.text ?? ''
}

export function textPripomienky(db: Databaza, predpisId: string, kanal: 'email' | 'sms', dnes: string, sablonaId?: string) {
  const p = db.predpisy.find((x) => x.id === predpisId)
  if (!p) return ''
  const n = db.najomnici.find((x) => x.id === p.najomnikId)
  const zaplatene = db.platby.filter((x) => x.predpisId === p.id).reduce((s, x) => s + x.suma, 0)
  return vyplnSablonu(sablona(db, sablonaId ?? (kanal === 'email' ? 'pripomienka-email' : 'pripomienka-sms')), {
    oslovenie: n?.oslovenie.replace(/^Pán/, 'pán').replace(/^Pani/, 'pani') ?? '',
    mesiac: mesiac(p.mesiac),
    suma: eur(p.suma - zaplatene),
    splatnost: datum(p.splatnost),
    dni: dni(Math.max(0, rozdielDni(p.splatnost, dnes))),
    iban: ibanFormat(db.prenajimatel.iban),
    vs: p.vs,
    prenajimatel: db.prenajimatel.meno,
  })
}

export function odkazAplikacie(cesta: string): string {
  const { origin, pathname } = window.location
  return `${origin}${pathname}#${cesta}`
}
