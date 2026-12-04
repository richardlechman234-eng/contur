import { useState } from 'react'
import { Phone, Plus, Trash2 } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { noveId } from '../../domain/id'
import { Hlavicka, Karta } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Pole } from '../../components/ui/Pole'
import { Prazdne } from '../../components/ui/Stavy'

export default function Remeselnici() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [novy, setNovy] = useState(false)
  const [f, setF] = useState({ meno: '', odbor: '', telefon: '' })
  const [chyba, setChyba] = useState('')
  const uloz = () => {
    if (!f.meno.trim() || !f.odbor.trim() || f.telefon.replace(/\D/g, '').length < 9) return setChyba('Vyplňte meno, odbor a telefón.')
    zmen((d) => { d.remeselnici.push({ id: noveId('r-'), meno: f.meno.trim(), odbor: f.odbor.trim(), telefon: f.telefon.trim() }) }, { toast: 'Remeselník je pridaný.' })
    setF({ meno: '', odbor: '', telefon: '' })
    setNovy(false)
  }
  return (
    <div>
      <Hlavicka nadpis="Remeselníci" popis="Váš zoznam overených ľudí." akcie={<Tlacidlo ikona={<Plus size={18} />} onClick={() => setNovy(true)}>Pridať</Tlacidlo>} />
      {db.remeselnici.length === 0 ? <Prazdne nadpis="Zoznam je prázdny" text="Pridajte inštalatéra, elektrikára a ďalších, ktorým dôverujete." /> : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {db.remeselnici.map((r) => (
            <li key={r.id}><Karta className="flex items-center justify-between gap-2 p-4">
              <span className="min-w-0"><span className="block font-bold">{r.meno}</span><span className="text-sm text-muted">{r.odbor}</span></span>
              <span className="flex shrink-0">
                <a href={`tel:${r.telefon.replace(/\s/g, '')}`} className="grid size-11 place-items-center rounded-full text-accent-ink hover:bg-surface-2" aria-label={`Zavolať ${r.meno}, ${r.telefon}`}><Phone size={20} /></a>
                <button type="button" className="grid size-11 place-items-center rounded-full text-muted hover:bg-surface-2" aria-label={`Odstrániť ${r.meno}`} onClick={() => zmen((d) => { d.remeselnici = d.remeselnici.filter((x) => x.id !== r.id) }, { toast: `${r.meno} je odstránený.`, vratitelne: true })}><Trash2 size={18} /></button>
              </span>
            </Karta></li>
          ))}
        </ul>
      )}
      {novy && (
        <Dialog otvoreny zatvor={() => setNovy(false)} nadpis="Nový remeselník" paticka={<><Tlacidlo varianta="secondary" onClick={() => setNovy(false)}>Zrušiť</Tlacidlo><Tlacidlo onClick={uloz}>Pridať</Tlacidlo></>}>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); uloz() }}>
            <Pole label="Meno" value={f.meno} onChange={(e) => setF({ ...f, meno: e.target.value })} autoFocus />
            <Pole label="Odbor" value={f.odbor} onChange={(e) => setF({ ...f, odbor: e.target.value })} placeholder="Inštalatér, elektrikár…" />
            <Pole label="Telefón" type="tel" value={f.telefon} onChange={(e) => setF({ ...f, telefon: e.target.value })} chyba={chyba} />
          </form>
        </Dialog>
      )}
    </div>
  )
}
