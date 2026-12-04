import type { Databaza } from '../domain/typy'

/**
 * Jedno rozhranie pre prácu s údajmi.
 * Teraz ho implementuje localStorage (LocalRepository).
 * Pre ostrú verziu stačí napísať napr. SupabaseRepository s rovnakými metódami
 * a vymeniť ho v store/databaza.ts.
 */
export interface NajomkoRepository {
  nacitaj(): Databaza | null
  uloz(db: Databaza): void
  vymaz(): void
}

export class ChybaUlozenia extends Error {}
