import { useNajomnik } from './useNajomnik'
import { useDb } from '../../store/databaza'
import { teraz } from '../../domain/datumy'
import { noveId } from '../../domain/id'
import { Hlavicka } from '../../components/ui/Karta'
import { Vlakno } from '../../components/Vlakno'

export default function NSpravy() {
  const { db, najomnik } = useNajomnik()
  const zmen = useDb((s) => s.zmen)
  if (!najomnik) return null
  const spravy = db.spravy.filter((s) => s.vlakno === najomnik.id).sort((a, b) => a.cas.localeCompare(b.cas))
  return (
    <div className="mx-auto max-w-2xl">
      <Hlavicka nadpis="Správy" popis={`Prenajímateľ: ${db.prenajimatel.meno}`} />
      <Vlakno
        spravy={spravy}
        ja="najomnik"
        mena={{ najomnik: 'Vy', prenajimatel: db.prenajimatel.meno, uchadzac: '' }}
        odoslat={(text) => zmen((d) => { d.spravy.push({ id: noveId('s-'), bytId: najomnik.bytId, vlakno: najomnik.id, od: 'najomnik', text, cas: teraz() }) }, { vratitelne: false })}
      />
    </div>
  )
}
