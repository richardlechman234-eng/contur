import { describe, expect, it } from 'vitest'
import { decode } from 'bysquare/pay'
import { stavPredpisu, urokZOmeskania, variabilnySymbol, vytvorPredpis } from './predpis'
import { nacitajCsv, sparujPlatby } from './parovanie'
import { vypocitajVyuctovanie, zaplateneZalohy } from './vyuctovanie'
import { pomerNajmuKPrijmu } from './pomerPrijmu'
import { payBySquare } from './paybysquare'
import { jePlatnyIban } from './iban'
import { danovyPrehlad, vynosBytu } from './dane'
import { datum, eur, percento } from '../format'
import type { Platba, Vydavok } from '../typy'

const zmluva = {
  id: 'z1',
  bytId: 'b1',
  najomnikId: 'n1',
  najom: 650,
  zalohy: { sluzby: 90, elektrina: 40 },
  splatnostDen: 10,
}

describe('formát', () => {
  it('sumy a dátumy po slovensky', () => {
    expect(eur(1250)).toBe('1 250,00 €')
    expect(eur(-12.5)).toBe('−12,50 €')
    expect(datum('2026-12-04')).toBe('4. 12. 2026')
    expect(percento(0.3125)).toBe('31,3 %')
  })
})

describe('predpis', () => {
  it('vytvorí predpis s nájmom a zálohami', () => {
    const p = vytvorPredpis(zmluva, '2026-12', '1')
    expect(p.suma).toBe(780)
    expect(p.polozky).toHaveLength(3)
    expect(p.splatnost).toBe('2026-12-10')
    expect(p.vs).toBe('2612001')
  })
  it('splatnosť 31 vo februári padne na posledný deň', () => {
    const p = vytvorPredpis({ ...zmluva, splatnostDen: 31 }, '2027-02', '7')
    expect(p.splatnost).toBe('2027-02-28')
  })
  it('variabilný symbol', () => {
    expect(variabilnySymbol('2027-01', '12')).toBe('2701012')
  })
  it('stavy predpisu', () => {
    const p = vytvorPredpis(zmluva, '2026-12', '1')
    const platba = (suma: number): Platba => ({
      id: 'x', datum: '2026-12-09', suma, vs: p.vs, protistrana: '', sprava: '', predpisId: p.id, zdroj: 'rucne',
    })
    expect(stavPredpisu(p, [], '2026-12-05')).toEqual({ typ: 'caka', zaplatene: 0, dniDoSplatnosti: 5 })
    expect(stavPredpisu(p, [], '2026-12-16')).toEqual({ typ: 'meska', zaplatene: 0, meskaDni: 6 })
    expect(stavPredpisu(p, [platba(780)], '2026-12-16').typ).toBe('zaplatene')
    expect(stavPredpisu(p, [platba(500)], '2026-12-16')).toMatchObject({ typ: 'ciastocne', chyba: 280, meskaDni: 6 })
  })
  it('úrok z omeškania', () => {
    expect(urokZOmeskania(730, 10, 10)).toBe(2)
    expect(urokZOmeskania(730, 0, 10)).toBe(0)
  })
})

describe('párovanie platieb', () => {
  const a = vytvorPredpis(zmluva, '2026-12', '1')
  const b = vytvorPredpis({ ...zmluva, id: 'z2', najom: 480, zalohy: { sluzby: 110 } }, '2026-12', '2')
  it('páruje podľa VS, potom podľa jedinečnej sumy', () => {
    const v = sparujPlatby(
      [
        { datum: '2026-12-08', suma: 780, vs: '2612001', protistrana: 'A', sprava: '' },
        { datum: '2026-12-09', suma: 590, vs: '', protistrana: 'B', sprava: '' },
        { datum: '2026-12-09', suma: 33, vs: '999', protistrana: 'C', sprava: '' },
        { datum: '2026-12-09', suma: -50, vs: '', protistrana: 'Odchod', sprava: '' },
      ],
      [a, b],
    )
    expect(v.sparovane.map((s) => s.predpis.id)).toEqual([a.id, b.id])
    expect(v.sparovane.every((s) => s.presne)).toBe(true)
    expect(v.nesparovane.map((r) => r.protistrana)).toEqual(['C'])
  })
  it('čiastočná platba nie je presná', () => {
    const v = sparujPlatby([{ datum: '2026-12-08', suma: 300, vs: '02612001', protistrana: '', sprava: '' }], [a])
    expect(v.sparovane[0].presne).toBe(false)
  })
  it('načíta CSV so slovenským formátom', () => {
    const { riadky, chyby } = nacitajCsv('Dátum;Suma;VS;Protistrana;Správa\n8.12.2026;780,00;2612001;Jana A;nájom\nzlé;x;;;')
    expect(riadky[0]).toMatchObject({ datum: '2026-12-08', suma: 780, vs: '2612001' })
    expect(chyby).toHaveLength(1)
  })
})

describe('vyúčtovanie', () => {
  it('spočíta zaplatené zálohy a výsledok', () => {
    const p = vytvorPredpis(zmluva, '2025-01', '1')
    const platby: Platba[] = [
      { id: 'x', datum: '2025-01-10', suma: 780, vs: '', protistrana: '', sprava: '', predpisId: p.id, zdroj: 'rucne' },
    ]
    expect(zaplateneZalohy([p], platby)).toEqual({ sluzby: 90, elektrina: 40 })
    const v = vypocitajVyuctovanie({ sluzby: 1080, elektrina: 480 }, [
      { typ: 'sluzby', suma: 1000 },
      { typ: 'elektrina', suma: 530 },
    ])
    expect(v.vysledok).toBe(30)
    expect(v.riadky.find((r) => r.typ === 'elektrina')?.rozdiel).toBe(-50)
    expect(v.noveZalohyMesacne).toEqual({ sluzby: 84, elektrina: 45 })
  })
})

describe('pomer nájmu k príjmu', () => {
  it('hranice 33 % a 45 %', () => {
    expect(pomerNajmuKPrijmu(330, 1000).uroven).toBe('zelena')
    expect(pomerNajmuKPrijmu(450, 1000).uroven).toBe('jantarova')
    expect(pomerNajmuKPrijmu(451, 1000).uroven).toBe('cervena')
    expect(pomerNajmuKPrijmu(300, 0).uroven).toBe('cervena')
  })
})

describe('PAY by square', () => {
  it('QR obsahuje IBAN, sumu, EUR, VS a správu', () => {
    const qr = payBySquare({
      iban: 'SK95 0900 0000 0001 2345 6789',
      suma: 780,
      vs: '2612001',
      sprava: 'Nájom december 2026, byt Petržalka',
      prijemca: 'Ing. Marek Hudec',
      splatnost: '2026-12-10',
    })
    const d = decode(qr)
    const p = d.payments[0]
    expect(p.amount).toBe(780)
    expect(p.currencyCode).toBe('EUR')
    expect(p.variableSymbol).toBe('2612001')
    expect(p.bankAccounts[0].iban).toBe('SK9509000000000123456789')
    expect(p.paymentNote).toBe('Najom december 2026, byt Petrzalka')
    expect(p.paymentDueDate).toBe('20261210')
  })
  it('IBAN kontrola', () => {
    expect(jePlatnyIban('SK95 0900 0000 0001 2345 6789')).toBe(true)
    expect(jePlatnyIban('SK96 0900 0000 0001 2345 6789')).toBe(false)
  })
})

describe('dane', () => {
  it('oslobodená suma a pomerné výdavky', () => {
    const v: Vydavok[] = [{ id: '1', bytId: 'b', kategoria: 'opravy', popis: '', suma: 1000, datum: '2026-03-01' }]
    const d = danovyPrehlad(2026, 5000, v, 500)
    expect(d.zdanitelnePrijmy).toBe(4500)
    expect(d.uplatnitelneVydavky).toBe(900)
    expect(d.zakladDane).toBe(3600)
    expect(vynosBytu(6000, 150000)).toBeCloseTo(0.04)
  })
})
