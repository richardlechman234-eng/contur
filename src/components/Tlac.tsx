import type { ReactNode } from 'react'
import { Printer } from 'lucide-react'
import { Tlacidlo } from './ui/Button'
import { PRAVNE } from '../config/pravne'

/** Obal dokumentu na tlač alebo uloženie ako PDF (cez tlač prehliadača). */
export function TlacovyDokument({ nadpis, children, vzor = true }: { nadpis: string; children: ReactNode; vzor?: boolean }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2 netlacit">
        <Tlacidlo ikona={<Printer size={18} />} onClick={() => window.print()}>Stiahnuť PDF / Tlačiť</Tlacidlo>
        <p className="w-full text-sm text-muted">V okne tlače zvoľte „Uložiť ako PDF“.</p>
      </div>
      <article className="tlac-oblast rounded-card border border-line bg-white p-5 text-[15px] leading-relaxed text-[#1B1F22] sm:p-8">
        {vzor && (
          <p className="mb-4 rounded-lg border border-[#B45309]/40 bg-[#FBF0E1] px-3 py-2 text-sm font-semibold text-[#92400E]">
            {PRAVNE.upozornenieVzor}
          </p>
        )}
        <h2 className="mb-4 text-center font-display text-xl font-extrabold">{nadpis}</h2>
        {children}
      </article>
    </div>
  )
}
