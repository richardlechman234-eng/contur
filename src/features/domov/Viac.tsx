import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { SKUPINY_PRENAJIMATEL, SPODNA_PRENAJIMATEL } from '../../components/layout/navigacia'
import { Hlavicka } from '../../components/ui/Karta'

export default function Viac() {
  const vSpodnej = new Set(SPODNA_PRENAJIMATEL.map((p) => p.to))
  return (
    <div className="space-y-6">
      <Hlavicka nadpis="Viac" popis="Všetky časti aplikácie podľa toho, čo práve riešite." />
      {SKUPINY_PRENAJIMATEL.map((s) => {
        const polozky = s.polozky.filter((p) => !vSpodnej.has(p.to))
        if (!polozky.length) return null
        return (
          <section key={s.nazov} aria-labelledby={`sk-${s.nazov}`}>
            <h2 id={`sk-${s.nazov}`} className="mb-2 text-sm font-bold tracking-wide text-muted uppercase">{s.nazov}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
              {polozky.map((p) => (
                <li key={p.to}>
                  <Link to={p.to} className="flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-surface-2">
                    <p.ikona size={22} aria-hidden className="shrink-0 text-accent-ink" />
                    <span className="min-w-0 flex-1"><span className="block font-semibold">{p.nazov}</span>{p.popis && <span className="block text-sm text-muted">{p.popis}</span>}</span>
                    <ChevronRight size={20} aria-hidden className="text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <Link to="/" className="flex min-h-12 items-center justify-center text-base font-semibold text-muted underline underline-offset-4">Odísť z dema</Link>
    </div>
  )
}
