import { create } from 'zustand'
import type { Databaza } from '../domain/typy'
import { LocalRepository } from '../data/localRepository'
import { vytvorDemoData } from '../data/demoData'
import { dnes, pridajMesiace, teraz } from '../domain/datumy'
import { noveId } from '../domain/id'
import { PRAVNE } from '../config/pravne'
import { ukazToast } from './toast'
import { spustiAutomatiku } from '../data/automatika'

const repo = new LocalRepository()

/** Údaje neúspešných uchádzačov sa po 6 mesiacoch vymažú. */
export function vymazStarychUchadzacov(db: Databaza, den: string): number {
  const hranica = pridajMesiace(den, -PRAVNE.vymazatNeuspesnychUchadzacovPoMesiacoch)
  const pred = db.uchadzaci.length
  db.uchadzaci = db.uchadzaci.filter(
    (u) => !(u.stav === 'zamietnuty' && u.zamietnutyDna && u.zamietnutyDna <= hranica),
  )
  return pred - db.uchadzaci.length
}

function nacitajAleboVytvor(): Databaza {
  const db = repo.nacitaj() ?? vytvorDemoData(dnes())
  spustiAutomatiku(db, dnes())
  const vymazanych = vymazStarychUchadzacov(db, dnes())
  if (vymazanych > 0)
    db.aktivity.unshift({
      id: noveId('a-'),
      kto: 'Nájomko (automaticky)',
      akcia: `Vymazal údaje ${vymazanych} neúspešných uchádzačov po uplynutí 6 mesiacov`,
      cas: teraz(),
    })
  return db
}

interface Moznosti {
  /** záznam do histórie aktivít */
  aktivita?: string
  kto?: string
  /** text upozornenia s tlačidlom Vrátiť späť */
  toast?: string
  vratitelne?: boolean
}

interface StavDb {
  db: Databaza
  zaloha: Databaza | null
  chyba: string | null
  zmen: (fn: (draft: Databaza) => void, m?: Moznosti) => void
  vratSpat: () => void
  obnovDemo: () => void
  vymazVsetko: () => void
}

export const useDb = create<StavDb>((set, get) => ({
  db: nacitajAleboVytvor(),
  zaloha: null,
  chyba: null,

  zmen: (fn, m = {}) => {
    const povodna = get().db
    const draft = structuredClone(povodna)
    fn(draft)
    if (m.aktivita)
      draft.aktivity.unshift({
        id: noveId('a-'),
        kto: m.kto ?? draft.prenajimatel.meno,
        akcia: m.aktivita,
        cas: teraz(),
      })
    try {
      repo.uloz(draft)
      set({ db: draft, zaloha: m.vratitelne === false ? null : povodna, chyba: null })
      if (m.toast) ukazToast(m.toast, m.vratitelne !== false)
    } catch (e) {
      set({ chyba: (e as Error).message })
      ukazToast((e as Error).message, false, 'chyba')
    }
  },

  vratSpat: () => {
    const z = get().zaloha
    if (!z) return
    try {
      repo.uloz(z)
    } catch {
      /* stav v pamäti sa aj tak vráti */
    }
    set({ db: z, zaloha: null })
    ukazToast('Zmena bola vrátená.', false)
  },

  obnovDemo: () => {
    const db = vytvorDemoData(dnes())
    db.spatnaVazba = get().db.spatnaVazba // spätná väzba sa pri obnovení nestratí
    spustiAutomatiku(db, dnes())
    repo.uloz(db)
    set({ db, zaloha: null, chyba: null })
    ukazToast('Demo dáta boli obnovené do pôvodného stavu.', false)
  },

  vymazVsetko: () => {
    repo.vymaz()
    const db = vytvorDemoData(dnes())
    set({ db, zaloha: null })
  },
}))
