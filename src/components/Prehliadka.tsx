import { useEffect, useLayoutEffect, useState } from 'react'
import { create } from 'zustand'
import { citaj, zapis } from '../config/ulozisko'
import { Tlacidlo } from './ui/Button'

export interface KrokPrehliadky {
  ciel: string // hodnota data-tour (na mobile sa hľadá aj „-m“)
  text: string
}

/** Stav prehliadky. Spustiť znova: usePrehliadka.getState().spusti() */
export const usePrehliadka = create<{ aktivna: boolean; spusti: () => void; ukonci: () => void }>((set) => ({
  aktivna: citaj('najomko-prehliadka') !== '1',
  spusti: () => set({ aktivna: true }),
  ukonci: () => {
    zapis('najomko-prehliadka', '1')
    set({ aktivna: false })
  },
}))

function najdiCiel(ciel: string): HTMLElement | null {
  const kandidati = document.querySelectorAll<HTMLElement>(`[data-tour="${ciel}"], [data-tour="${ciel}-m"]`)
  return [...kandidati].find((e) => e.offsetParent !== null) ?? null
}

/** Krátka prehliadka v bublinách pri prvkoch navigácie. */
export function Prehliadka({ kroky }: { kroky: KrokPrehliadky[] }) {
  const { aktivna, ukonci } = usePrehliadka()
  const [krok, setKrok] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)

  useLayoutEffect(() => {
    if (!aktivna) return
    const zmeraj = () => setRect(najdiCiel(kroky[krok].ciel)?.getBoundingClientRect() ?? null)
    zmeraj()
    window.addEventListener('resize', zmeraj)
    return () => window.removeEventListener('resize', zmeraj)
  }, [aktivna, krok, kroky])

  useEffect(() => {
    if (!aktivna) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && ukonci()
    window.addEventListener('keydown', esc)
    document.getElementById('prehliadka-text')?.focus()
    return () => window.removeEventListener('keydown', esc)
  }, [aktivna, krok, ukonci])

  if (!aktivna) return null
  const posledny = krok === kroky.length - 1
  const sirka = Math.min(320, window.innerWidth - 24)
  let styl: React.CSSProperties = { left: 12, bottom: 96, width: sirka }
  if (rect) {
    const dole = rect.top > window.innerHeight / 2
    const vpravo = rect.right + sirka + 24 < window.innerWidth && rect.width < 300
    const left = vpravo ? rect.right + 14 : Math.min(Math.max(12, rect.left + rect.width / 2 - sirka / 2), window.innerWidth - sirka - 12)
    styl = vpravo
      ? { left, top: Math.max(12, rect.top - 8), width: sirka }
      : dole
        ? { left, bottom: window.innerHeight - rect.top + 12, width: sirka }
        : { left, top: rect.bottom + 12, width: sirka }
  }

  return (
    <div className="fixed inset-0 z-50 netlacit" role="dialog" aria-modal="true" aria-labelledby="prehliadka-text">
      <div className="absolute inset-0 bg-black/40" onClick={ukonci} />
      {rect && (
        <div
          className="pointer-events-none absolute rounded-[12px] ring-4 ring-accent"
          style={{ left: rect.left - 4, top: rect.top - 4, width: rect.width + 8, height: rect.height + 8, boxShadow: '0 0 0 9999px rgba(0,0,0,0.001)' }}
        />
      )}
      <div className="absolute rounded-card border border-line bg-surface p-4 shadow-xl" style={styl}>
        <p className="text-sm font-semibold text-muted">Krok {krok + 1} z {kroky.length}</p>
        <p id="prehliadka-text" tabIndex={-1} className="mt-1 text-lg font-bold outline-none">{kroky[krok].text}</p>
        <div className="mt-4 flex justify-between gap-2">
          <Tlacidlo varianta="ghost" onClick={ukonci}>Preskočiť</Tlacidlo>
          <Tlacidlo onClick={() => (posledny ? ukonci() : setKrok(krok + 1))}>{posledny ? 'Hotovo' : 'Ďalej'}</Tlacidlo>
        </div>
      </div>
    </div>
  )
}
