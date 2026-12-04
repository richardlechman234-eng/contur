import { useRef, useState, type ReactNode } from 'react'
import { Download, Printer } from 'lucide-react'
import { Tlacidlo } from './ui/Button'
import { PRAVNE } from '../config/pravne'
import { stiahniPdf, nazovSuboru } from '../utils/pdf'

/** Obal dokumentu: stiahnutie PDF (hlavná akcia) alebo tlač (druhá možnosť). */
export function TlacovyDokument({ nadpis, children, vzor = true, subor }: { nadpis: string; children: ReactNode; vzor?: boolean; subor?: string }) {
  const ref = useRef<HTMLElement>(null)
  const [stav, setStav] = useState<'nic' | 'pracujem' | 'chyba'>('nic')
  const stiahni = async () => {
    if (!ref.current) return
    setStav('pracujem')
    try {
      await stiahniPdf(ref.current, nazovSuboru(subor ?? nadpis))
      setStav('nic')
    } catch {
      setStav('chyba')
    }
  }
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2 netlacit">
        <Tlacidlo ikona={<Download size={18} />} onClick={stiahni} disabled={stav === 'pracujem'}>{stav === 'pracujem' ? 'Pripravujem PDF…' : 'Stiahnuť PDF'}</Tlacidlo>
        <Tlacidlo varianta="ghost" ikona={<Printer size={18} />} onClick={() => window.print()}>Tlačiť</Tlacidlo>
        {stav === 'chyba' && <p role="alert" className="w-full text-sm text-err-ink">PDF sa nepodarilo vytvoriť. Skúste Tlačiť → Uložiť ako PDF.</p>}
      </div>
      <article ref={ref} className="tlac-oblast rounded-card border border-line bg-white p-5 text-base leading-relaxed text-[#1B1F22] sm:p-8">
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
