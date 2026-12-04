import { Link } from 'react-router-dom'
import { Phone, Mail, FileText, Gauge, MessageSquareHeart, ChevronRight } from 'lucide-react'
import { useNajomnik } from './useNajomnik'
import { useUi } from '../../store/ui'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Vyber } from '../../components/ui/Pole'

export default function NViac() {
  const { db, najomnik, aktivni } = useNajomnik()
  const nastav = useUi((s) => s.nastavNajomnika)
  const p = db.prenajimatel
  const odkazy = [
    { to: '/najomnik/dokumenty', nazov: 'Zmluva a dokumenty', ikona: FileText },
    { to: '/najomnik/merace', nazov: 'Stav meračov', ikona: Gauge },
    { to: '/najomnik/spatna-vazba', nazov: 'Poslať spätnú väzbu', ikona: MessageSquareHeart },
  ]
  return (
    <div className="space-y-6">
      <Hlavicka nadpis="Viac" popis="Kontakt na prenajímateľa a ďalšie časti portálu." />
      <Sekcia nadpis="Kontakt na prenajímateľa">
        <Karta className="space-y-1 p-4">
          <p className="font-bold">{p.meno}</p>
          <a href={`tel:${p.telefon.replace(/\s/g, '')}`} className="flex min-h-11 items-center gap-2 text-accent-ink"><Phone size={18} aria-hidden /> {p.telefon}</a>
          <a href={`mailto:${p.email}`} className="flex min-h-11 items-center gap-2 break-all text-accent-ink"><Mail size={18} aria-hidden /> {p.email}</a>
        </Karta>
      </Sekcia>
      <Karta><ul className="divide-y divide-line">
        {odkazy.map((o) => (
          <li key={o.to}><Link to={o.to} className="flex min-h-14 items-center gap-3 px-4 hover:bg-surface-2"><o.ikona size={20} className="text-accent-ink" aria-hidden /><span className="flex-1 font-medium">{o.nazov}</span><ChevronRight size={18} className="text-muted" aria-hidden /></Link></li>
        ))}
      </ul></Karta>
      <Sekcia nadpis="Demo">
        <Karta className="p-4">
          <Vyber label="Pozerať portál ako nájomník" value={najomnik?.id ?? ''} onChange={(e) => nastav(e.target.value)}>
            {aktivni.map((n) => <option key={n.id} value={n.id}>{n.meno}</option>)}
          </Vyber>
        </Karta>
      </Sekcia>
      <Link to="/" className="flex min-h-12 items-center justify-center font-semibold text-muted underline underline-offset-4">Odísť z dema</Link>
    </div>
  )
}
