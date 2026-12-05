import { describe, expect, it } from 'vitest'
import { migrujUlozisko } from './migracia'

function pamat(init: Record<string, string>) {
  const m = new Map(Object.entries(init))
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m }
}

describe('migrácia Contur → Nájomko', () => {
  it('presunie staré kľúče a premenuje autora aktivít', () => {
    const ls = pamat({ 'contur-demo-v1': '{"aktivity":[{"kto":"Contur"},{"kto":"Contur (automaticky)"}]}', 'contur-ui': '{"x":1}' })
    migrujUlozisko(ls)
    expect(ls.m.get('najomko-demo-v1')).toBe('{"aktivity":[{"kto":"Nájomko"},{"kto":"Nájomko (automaticky)"}]}')
    expect(ls.m.get('najomko-ui')).toBe('{"x":1}')
    expect([...ls.m.keys()].some((k) => k.startsWith('contur'))).toBe(false)
  })
  it('neprepíše novšie dáta pod novým kľúčom', () => {
    const ls = pamat({ 'contur-ui': 'stare', 'najomko-ui': 'nove' })
    migrujUlozisko(ls)
    expect(ls.m.get('najomko-ui')).toBe('nove')
    expect(ls.m.has('contur-ui')).toBe(false)
  })
  it('presunie všetky staré kľúče a nič iné nezmení', () => {
    const ls = pamat({ 'contur-info-sukromie': '1', 'contur-prehliadka': 'videna', iny: 'x' })
    migrujUlozisko(ls)
    expect(Object.fromEntries(ls.m)).toEqual({ 'najomko-info-sukromie': '1', 'najomko-prehliadka': 'videna', iny: 'x' })
  })
  it('bez starých kľúčov nerobí nič', () => {
    const ls = pamat({ 'najomko-ui': 'nove' })
    migrujUlozisko(ls)
    expect(Object.fromEntries(ls.m)).toEqual({ 'najomko-ui': 'nove' })
  })
})
