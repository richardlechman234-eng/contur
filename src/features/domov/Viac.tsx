import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { DALSIE } from '../../components/layout/navigacia'
import { Hlavicka } from '../../components/ui/Karta'

export default function Viac() {
  return (
    <div>
      <Hlavicka nadpis="Viac" />
      <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
        {DALSIE.map((p) => (
          <li key={p.to}>
            <Link to={p.to} className="flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-surface-2">
              <p.ikona size={22} aria-hidden className="shrink-0 text-accent-ink" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{p.nazov}</span>
                <span className="block text-sm text-muted">{p.popis}</span>
              </span>
              <ChevronRight size={20} aria-hidden className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/" className="mt-4 flex min-h-12 items-center justify-center text-[15px] font-semibold text-muted underline underline-offset-4">Odísť z dema</Link>
    </div>
  )
}
