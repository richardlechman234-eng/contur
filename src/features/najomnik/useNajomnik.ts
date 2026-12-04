import { useDb } from '../../store/databaza'
import { useUi } from '../../store/ui'

/** Prihlásený nájomník v deme (dá sa prepnúť v sekcii Viac). */
export function useNajomnik() {
  const db = useDb((s) => s.db)
  const id = useUi((s) => s.demoNajomnikId)
  const aktivni = db.najomnici.filter((n) => n.aktivny)
  const najomnik = aktivni.find((n) => n.id === id) ?? aktivni[0]
  const byt = db.byty.find((b) => b.id === najomnik?.bytId)
  const zmluva = db.zmluvy.find((z) => z.id === najomnik?.zmluvaId)
  return { db, najomnik, byt, zmluva, aktivni }
}
