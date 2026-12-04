import { useEffect, useId, useRef, useState } from 'react'
import { SLOVNIK, type Pojem } from '../../config/slovnik'

/** Malá ikona „?“ s vysvetlením na jeden riadok. Klik alebo Enter ju otvorí, Esc a klik mimo zatvorí. */
export function Vysvetlivka({ pojem, className = '' }: { pojem: Pojem; className?: string }) {
  const [otvorena, setOtvorena] = useState(false)
  const id = useId()
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!otvorena) return
    const mimo = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOtvorena(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOtvorena(false)
    document.addEventListener('click', mimo)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('click', mimo)
      document.removeEventListener('keydown', esc)
    }
  }, [otvorena])
  return (
    <span ref={ref} className={`relative inline-flex align-middle ${className}`}>
      <button
        type="button"
        aria-expanded={otvorena}
        aria-controls={id}
        aria-label="Čo to znamená?"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOtvorena(!otvorena) }}
        className="-my-2 grid size-11 place-items-center rounded-full text-muted hover:text-ink"
      >
        <span aria-hidden className="grid size-5 place-items-center rounded-full border-[1.5px] border-current text-[13px] leading-none font-bold">?</span>
      </button>
      {otvorena && (
        <span id={id} role="note" className="absolute top-full left-1/2 z-40 mt-1 w-64 max-w-[80vw] -translate-x-1/2 rounded-[12px] bg-ink px-3 py-2 text-left text-base font-normal text-surface shadow-lg">
          {SLOVNIK[pojem]}
        </span>
      )}
    </span>
  )
}
