import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import type { Sprava } from '../domain/typy'
import { datumCas } from '../domain/format'
import { Tlacidlo } from './ui/Button'

/** Konverzácia. `ja` určuje, ktoré správy sú „moje“ (vpravo). */
export function Vlakno({ spravy, ja, odoslat, mena, pociatocnyText = '' }: { spravy: Sprava[]; ja: Sprava['od']; odoslat: (text: string) => void; mena: Record<Sprava['od'], string>; pociatocnyText?: string }) {
  const [text, setText] = useState(pociatocnyText)
  const koniec = useRef<HTMLDivElement>(null)
  useEffect(() => {
    koniec.current?.scrollIntoView({ block: 'nearest' })
  }, [spravy.length])
  const posli = () => {
    if (!text.trim()) return
    odoslat(text.trim())
    setText('')
  }
  return (
    <div className="flex flex-col gap-3">
      <ol className="space-y-3" aria-label="Správy" aria-live="polite">
        {spravy.length === 0 && <li className="py-6 text-center text-muted">Zatiaľ žiadne správy.</li>}
        {spravy.map((s) => {
          const moja = s.od === ja
          return (
            <li key={s.id} className={`flex ${moja ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-[16px] px-4 py-2.5 ${moja ? 'rounded-br-[4px] bg-accent text-white' : 'rounded-bl-[4px] border border-line bg-surface'}`}>
                <p className="whitespace-pre-line">{s.text}</p>
                <p className={`mt-1 text-[13px] ${moja ? 'text-white/85' : 'text-muted'}`}>{mena[s.od]} · {datumCas(s.cas)}</p>
              </div>
            </li>
          )
        })}
      </ol>
      <div ref={koniec} />
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); posli() }}>
        <label className="sr-only" htmlFor="nova-sprava">Nová správa</label>
        <textarea id="nova-sprava" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Napíšte správu…" className="min-h-12 flex-1 resize-none rounded-[12px] border border-line-strong bg-surface px-3.5 py-2.5 text-base focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25" onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) posli() }} />
        <Tlacidlo type="submit" aria-label="Odoslať správu" className="size-12 !px-0" disabled={!text.trim()}><Send size={20} /></Tlacidlo>
      </form>
    </div>
  )
}
