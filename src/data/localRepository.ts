import type { Databaza } from '../domain/typy'
import { ChybaUlozenia, type NajomkoRepository } from './repository'
import { APP } from '../config/app'

export class LocalRepository implements NajomkoRepository {
  constructor(private kluc = APP.ulozisko) {}

  nacitaj(): Databaza | null {
    try {
      const raw = localStorage.getItem(this.kluc)
      if (!raw) return null
      const db = JSON.parse(raw) as Databaza
      return db && db.verzia === 1 ? db : null
    } catch {
      return null
    }
  }

  uloz(db: Databaza): void {
    try {
      localStorage.setItem(this.kluc, JSON.stringify(db))
    } catch {
      throw new ChybaUlozenia(
        'Údaje sa nepodarilo uložiť. Prehliadač má plné úložisko alebo ukladanie zakázal. Skúste zmenšiť fotky.',
      )
    }
  }

  vymaz(): void {
    try {
      localStorage.removeItem(this.kluc)
    } catch {
      /* nič */
    }
  }
}
