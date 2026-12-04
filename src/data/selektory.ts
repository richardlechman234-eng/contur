/** Odvodené údaje z databázy (čisté funkcie, bez UI). */
import type { Byt, Databaza, Najomnik, Predpis, Zmluva } from '../domain/typy'
import { rozdielDni, mesiacZ } from '../domain/datumy'
import { stavPredpisu, type StavPredpisu } from '../domain/vypocty/predpis'
import { dni, eur, datum, mesiac } from '../domain/format'

export function aktivnaZmluva(db: Databaza, bytId: string): Zmluva | undefined {
  return db.zmluvy.find((z) => z.bytId === bytId && z.stav === 'podpisana')
}

export function najomnikBytu(db: Databaza, bytId: string): Najomnik | undefined {
  return db.najomnici.find((n) => n.bytId === bytId && n.aktivny)
}

export type StavBytuInfo =
  | { typ: 'obsadeny'; text: string }
  | { typ: 'volny'; text: string; dni: number }
  | { typ: 'inzerat'; text: string; dni: number }

export function stavBytu(db: Databaza, byt: Byt, dnes: string): StavBytuInfo {
  if (najomnikBytu(db, byt.id)) return { typ: 'obsadeny', text: 'Obsadený' }
  const d = byt.volnyOd ? Math.max(0, rozdielDni(byt.volnyOd, dnes)) : 0
  if (byt.inzerat?.aktivny) return { typ: 'inzerat', text: `Na inzeráte, voľný ${dni(d)}`, dni: d }
  return { typ: 'volny', text: `Voľný ${dni(d)}`, dni: d }
}

export function zalohySpolu(z: Partial<Record<string, number>>): number {
  return Object.values(z).reduce<number>((s, v) => s + (v ?? 0), 0)
}

export interface PredpisSoStavom {
  predpis: Predpis
  stav: StavPredpisu
  byt?: Byt
  najomnik?: Najomnik
}

export function predpisySoStavom(db: Databaza, dnes: string, filter?: (p: Predpis) => boolean) {
  return db.predpisy
    .filter((p) => (filter ? filter(p) : true))
    .map<PredpisSoStavom>((predpis) => ({
      predpis,
      stav: stavPredpisu(predpis, db.platby, dnes),
      byt: db.byty.find((b) => b.id === predpis.bytId),
      najomnik: db.najomnici.find((n) => n.id === predpis.najomnikId),
    }))
}

export function mesacnySuhrn(db: Databaza, dnes: string) {
  const m = mesiacZ(dnes)
  const tento = predpisySoStavom(db, dnes, (p) => p.mesiac === m)
  const predpisane = tento.reduce((s, x) => s + x.predpis.suma, 0)
  const prijate = tento.reduce((s, x) => s + Math.min(x.stav.zaplatene, x.predpis.suma), 0)
  const meskajuce = predpisySoStavom(db, dnes).filter(
    (x) => x.stav.typ === 'meska' || (x.stav.typ === 'ciastocne' && x.stav.meskaDni > 0),
  )
  const dlh = meskajuce.reduce((s, x) => s + x.predpis.suma - x.stav.zaplatene, 0)
  const volne = db.byty.filter((b) => !najomnikBytu(db, b.id)).length
  return { mesiac: m, predpisane, prijate, chyba: predpisane - prijate, dlh, volne }
}

/* ---------- Úlohy na Domove ---------- */

export type TypUlohy =
  'meska-najom' | 'nova-porucha' | 'konci-zmluva' | 'nova-prihlaska' | 'odpocet' | 'chyba-doklad'
  | 'oznamena-platba'

export interface Uloha {
  id: string
  typ: TypUlohy
  naliehavost: number // vyššie = naliehavejšie
  nadpis: string
  popis: string
  bytId?: string
  refId: string
}

export function ulohyNaDnes(db: Databaza, dnes: string): Uloha[] {
  const ulohy: Uloha[] = []

  for (const x of predpisySoStavom(db, dnes)) {
    const meskaDni =
      x.stav.typ === 'meska' ? x.stav.meskaDni : x.stav.typ === 'ciastocne' ? x.stav.meskaDni : 0
    if (x.predpis.oznameneZaplatenie && x.stav.typ !== 'zaplatene') {
      ulohy.push({
        id: `oznamena-${x.predpis.id}`,
        typ: 'oznamena-platba',
        naliehavost: 150,
        nadpis: `${x.najomnik?.oslovenie ?? 'Nájomník'} oznámil, že zaplatil ${eur(x.predpis.suma - x.stav.zaplatene)}.`,
        popis: `Za ${mesiac(x.predpis.mesiac)}. Skontrolujte účet a platbu potvrďte.`,
        bytId: x.predpis.bytId,
        refId: x.predpis.id,
      })
      continue
    }
    if (meskaDni <= 0) continue
    const posledna = db.pripomienky
      .filter((p) => p.predpisId === x.predpis.id)
      .sort((a, b) => b.cas.localeCompare(a.cas))[0]
    const kto = x.najomnik?.oslovenie ?? 'Nájomník'
    const chyba = `Chýba ${eur(x.predpis.suma - x.stav.zaplatene)} za ${mesiac(x.predpis.mesiac)}.`
    ulohy.push({
      id: `meska-${x.predpis.id}`,
      typ: 'meska-najom',
      naliehavost: 100 + meskaDni,
      nadpis: `${kto} mešká s nájmom ${dni(meskaDni)}.`,
      popis: posledna
        ? `${chyba} ${posledna.automaticka ? 'Automatická pripomienka' : 'Pripomienka'} odišla ${datum(posledna.cas)}. Poslať ďalšiu?`
        : `${chyba} Poslať pripomienku?`,
      bytId: x.predpis.bytId,
      refId: x.predpis.id,
    })
  }

  for (const p of db.poruchy.filter((p) => p.stav === 'nova')) {
    const byt = db.byty.find((b) => b.id === p.bytId)
    ulohy.push({
      id: `porucha-${p.id}`,
      typ: 'nova-porucha',
      naliehavost: p.naliehavost === 'vysoka' ? 95 : 80,
      nadpis: `Nová porucha: ${p.kategoria.toLowerCase()} (${byt?.mesto ?? ''}).`,
      popis: `${p.popis} Priradiť remeselníkovi?`,
      bytId: p.bytId,
      refId: p.id,
    })
  }

  for (const z of db.zmluvy.filter((z) => z.stav === 'podpisana' && z.do)) {
    const zostava = rozdielDni(dnes, z.do!)
    if (zostava < 0 || zostava > 60) continue
    ulohy.push({
      id: `konci-${z.id}-${z.do}`,
      typ: 'konci-zmluva',
      naliehavost: 70 + (60 - zostava) / 2,
      nadpis: `Zmluva s nájomníkom ${z.najomnikMeno} končí o ${dni(zostava)}.`,
      popis: `Koniec nájmu ${datum(z.do)}. Predĺžiť alebo ukončiť?`,
      bytId: z.bytId,
      refId: z.id,
    })
  }

  for (const u of db.uchadzaci.filter((u) => u.stav === 'prihlaska')) {
    ulohy.push({
      id: `prihlaska-${u.id}`,
      typ: 'nova-prihlaska',
      naliehavost: 60,
      nadpis: `Nová prihláška: ${u.meno}.`,
      popis: `Byt ${db.byty.find((b) => b.id === u.bytId)?.mesto ?? ''}. Posúdiť a porovnať s ostatnými.`,
      bytId: u.bytId,
      refId: u.id,
    })
  }

  const koniecRoka = `${dnes.slice(0, 4)}-12-31`
  const doKonca = rozdielDni(dnes, koniecRoka)
  if (doKonca <= 30) {
    const ziadane = db.spravy.some(
      (s) => s.text.includes('stavy meračov') && rozdielDni(s.cas.slice(0, 10), dnes) < 20,
    )
    if (!ziadane)
      ulohy.push({
        id: `odpocet-${dnes.slice(0, 4)}`,
        typ: 'odpocet',
        naliehavost: 40,
        nadpis: `Blíži sa koncoročný odpočet meračov (${datum(koniecRoka)}).`,
        popis: 'Požiadajte nájomníkov, aby zapísali stavy meračov s fotkou.',
        refId: 'odpocet',
      })
  }

  for (const v of db.vydavky.filter((v) => !v.doklad && !v.bezDokladuOk)) {
    ulohy.push({
      id: `doklad-${v.id}`,
      typ: 'chyba-doklad',
      naliehavost: 20,
      nadpis: `Chýba doklad k výdavku „${v.popis}“.`,
      popis: `${eur(v.suma)}, ${datum(v.datum)}. Bez dokladu ho nemusíte vedieť uplatniť v daniach.`,
      bytId: v.bytId,
      refId: v.id,
    })
  }

  return ulohy
    .filter((u) => !db.skryteUlohy.includes(u.id))
    .sort((a, b) => b.naliehavost - a.naliehavost)
}

/** Údaje pre QR PAY by square k predpisu. */
export function udajeQr(db: Databaza, p: Predpis) {
  const byt = db.byty.find((b) => b.id === p.bytId)
  const zaplatene = db.platby.filter((x) => x.predpisId === p.id).reduce((s, x) => s + x.suma, 0)
  return {
    iban: db.prenajimatel.iban,
    suma: Math.max(0, Math.round((p.suma - zaplatene) * 100) / 100),
    vs: p.vs,
    sprava: `Najom ${mesiac(p.mesiac)}, ${byt?.mesto ?? ''}`.slice(0, 140),
    prijemca: db.prenajimatel.firma || db.prenajimatel.meno,
    splatnost: p.splatnost,
  }
}
