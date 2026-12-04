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
    const ciel = najdiCiel(kroky[krok].ciel)
    ciel?.scrollIntoView({ block: 'nearest' })
    zmeraj()
    const t = setTimeout(zmeraj, 250)
    window.addEventListener('resize', zmeraj)
    window.addEventListener('scroll', zmeraj, true)
    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', zmeraj)
      window.removeEventListener('scroll', zmeraj, true)
    }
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
  const vMenu = rect ? rect.left < 280 && rect.top < window.innerHeight - 120 && window.innerWidth >= 1024 : false
  const kde = !rect ? '' : vMenu ? 'Vľavo v menu.' : 'Dole v lište.'
  let styl: React.CSSProperties = { left: 12, bottom: 96, width: sirka }
  let sipka: 'vlavo' | 'dole' | 'hore' | null = null
  let sipkaPos = 0
  if (rect) {
    const dole = rect.top > window.innerHeight / 2
    const vpravo = rect.right + sirka + 32 < window.innerWidth && rect.width < 300
    const left = vpravo ? rect.right + 20 : Math.min(Math.max(12, rect.left + rect.width / 2 - sirka / 2), window.innerWidth - sirka - 12)
    if (vpravo) {
      styl = { left, top: Math.max(12, rect.top + rect.height / 2 - 40), width: sirka }
      sipka = 'vlavo'
    } else if (dole) {
      styl = { left, bottom: window.innerHeight - rect.top + 18, width: sirka }
      sipka = 'dole'
      sipkaPos = rect.left + rect.width / 2 - left
    } else {
      styl = { left, top: rect.bottom + 18, width: sirka }
      sipka = 'hore'
      sipkaPos = rect.left + rect.width / 2 - left
    }
  }

  return (
    <div className="fixed inset-0 z-50 netlacit" role="dialog" aria-modal="true" aria-labelledby="prehliadka-text">
      {/* klik mimo = preskočiť; stmavenie robí výrez nižšie */}
      <div className="absolute inset-0" onClick={ukonci} style={rect ? undefined : { background: 'rgba(0,0,0,0.5)' }} />
      {rect && (
        <>
          <div
            className="pointer-events-none absolute rounded-[12px]"
            style={{ left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12, boxShadow: '0 0 0 4px var(--accent), 0 0 0 9999px rgba(15,17,19,0.55)' }}
          />
          <div className="prehliadka-pulz pointer-events-none absolute rounded-[14px] border-4 border-accent" style={{ left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12 }} />
        </>
      )}
      <div className="absolute rounded-card border border-line bg-surface p-4 shadow-xl" style={styl}>
        {sipka === 'vlavo' && <span aria-hidden className="absolute top-8 -left-2 size-4 rotate-45 border-b border-l border-line bg-surface" />}
        {sipka === 'dole' && <span aria-hidden className="absolute -bottom-2 size-4 rotate-45 border-r border-b border-line bg-surface" style={{ left: Math.min(Math.max(16, sipkaPos - 8), sirka - 32) }} />}
        {sipka === 'hore' && <span aria-hidden className="absolute -top-2 size-4 rotate-45 border-t border-l border-line bg-surface" style={{ left: Math.min(Math.max(16, sipkaPos - 8), sirka - 32) }} />}
        <p className="text-sm font-semibold text-muted">Krok {krok + 1} z {kroky.length}{kde && ` · ${kde}`}</p>
        <p id="prehliadka-text" tabIndex={-1} className="mt-1 text-lg font-bold outline-none">{kroky[krok].text}</p>
        <div className="mt-4 flex justify-between gap-2">
          <Tlacidlo varianta="ghost" onClick={ukonci}>Preskočiť</Tlacidlo>
          <Tlacidlo onClick={() => (posledny ? ukonci() : setKrok(krok + 1))}>{posledny ? 'Hotovo' : 'Ďalej'}</Tlacidlo>
        </div>
      </div>
    </div>
  )
}
