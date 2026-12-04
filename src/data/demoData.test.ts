import { describe, expect, it } from 'vitest'
import { vytvorDemoData } from './demoData'
import { stavPredpisu } from '../domain/vypocty/predpis'
import { zaplateneZalohy } from '../domain/vypocty/vyuctovanie'
import { rozdelPlatbu } from '../domain/vypocty/parovanie'
import { datumPodpisu } from '../sablony/dokumenty'
import { cislo } from '../domain/format'

// Demo sa počíta od dnešného dňa – overíme viac „dnešných“ dátumov.
const DNI = ['2026-12-04', '2027-03-15', '2026-07-01', '2027-01-03']

describe.each(DNI)('demo dáta k %s', (dnes) => {
  const db = vytvorDemoData(dnes)

  it('odpočty každého merača rastú v čase', () => {
    for (const m of db.merace) {
      const o = db.odpocty.filter((x) => x.meracId === m.id).sort((a, b) => a.datum.localeCompare(b.datum))
      for (let i = 1; i < o.length; i++) expect(o[i].stav, `${m.id} ${o[i].datum}`).toBeGreaterThanOrEqual(o[i - 1].stav)
      expect(o.every((x) => x.datum <= dnes)).toBe(true)
    }
  })

  it('dátum zmluvy nie je po dátume podpisu a podpis nie je v budúcnosti', () => {
    for (const z of db.zmluvy.filter((x) => x.podpisy.length)) {
      expect(z.vytvorene.slice(0, 10) <= datumPodpisu(z)).toBe(true)
      expect(datumPodpisu(z) <= dnes).toBe(true)
      expect(z.od >= z.vytvorene.slice(0, 10)).toBe(true)
    }
  })

  it('stavy meračov v protokole sedia s históriou odpočtov', () => {
    const protokol = db.dokumenty.find((d) => d.id === 'd-protokol-kovac')!
    const riadky = protokol.data.merace as string[]
    const meraceBytu = db.merace.filter((m) => m.bytId === 'b-kosice')
    expect(riadky).toHaveLength(meraceBytu.length)
    for (const m of meraceBytu) {
      const riadok = riadky.find((r) => r.includes(m.cislo))!
      const hodnota = cislo(riadok.split(': ')[1].split(' ').slice(0, -1).join(' '))
      const o = db.odpocty.find((x) => x.meracId === m.id && x.datum === protokol.data.datum)
      expect(o?.stav).toBe(hodnota)
    }
    expect(riadky.some((r) => r.startsWith('Studená voda')) && riadky.some((r) => r.startsWith('Teplá voda'))).toBe(true)
  })

  it('predpisy: suma = súčet položiek, zaplatené platby sedia so sumou', () => {
    for (const p of db.predpisy) {
      expect(p.suma).toBeCloseTo(p.polozky.reduce((s, x) => s + x.suma, 0), 2)
      const platby = db.platby.filter((x) => x.predpisId === p.id)
      if (platby.length) expect(platby.reduce((s, x) => s + x.suma, 0)).toBeCloseTo(p.suma, 2)
    }
  })

  it('pán Kováč mešká s jedným predpisom', () => {
    const meskajuce = db.predpisy.filter((p) => p.zmluvaId === 'z-kovac').map((p) => stavPredpisu(p, db.platby, dnes)).filter((s) => s.typ === 'meska')
    expect(meskajuce).toHaveLength(1)
    if (Number(dnes.slice(8)) <= 28 + 6 && dnes === '2026-12-04') expect(meskajuce[0]).toMatchObject({ meskaDni: 6 })
  })

  it('vyúčtovania: zálohy zodpovedajú platbám', () => {
    for (const v of db.vyuctovania) {
      const pr = db.predpisy.filter((p) => p.zmluvaId === v.zmluvaId && p.mesiac.startsWith(String(v.rok)))
      expect(v.zaplateneZalohy).toEqual(zaplateneZalohy(pr, db.platby))
      for (const o of v.odpocty) expect(o.koniec).toBeGreaterThanOrEqual(o.zaciatok)
    }
  })

  it('každá podpísaná zmluva má informáciu o údajoch a domový poriadok', () => {
    for (const z of db.zmluvy.filter((x) => x.stav === 'podpisana')) {
      expect(db.dokumenty.some((d) => d.zmluvaId === z.id && d.typ === 'gdpr-info')).toBe(true)
      expect(db.dokumenty.some((d) => d.zmluvaId === z.id && d.typ === 'domovy-poriadok')).toBe(true)
    }
  })

  it('výdavky z porúch zodpovedajú cene opravy', () => {
    for (const p of db.poruchy.filter((x) => x.vydavokId)) expect(db.vydavky.find((v) => v.id === p.vydavokId)?.suma).toBe(p.cena)
  })
})

describe('rozdelenie platby', () => {
  it('platba za dva mesiace naraz sa rozdelí od najstaršieho', () => {
    const db = vytvorDemoData('2026-12-04')
    const otvorene = db.predpisy.filter((p) => p.zmluvaId === 'z-kovac' && stavPredpisu(p, db.platby, '2026-12-04').typ !== 'zaplatene')
    const r = rozdelPlatbu(1090, otvorene, db.platby)
    expect(r.casti.map((c) => c.suma)).toEqual([545, 545])
    expect(r.zvysok).toBe(0)
    expect(rozdelPlatbu(600, otvorene, db.platby)).toMatchObject({ casti: [{ suma: 545 }, { suma: 55 }], zvysok: 0 })
  })
})
