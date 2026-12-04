import { useRef } from 'react'

interface Props<T extends string> {
  moznosti: { id: T; nazov: string; pocet?: number }[]
  hodnota: T
  zmen: (id: T) => void
  label: string
}

/** Prepínač záložiek ovládateľný šípkami. Na mobile sa zalomí do riadkov. */
export function Zalozky<T extends string>({ moznosti, hodnota, zmen, label }: Props<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const klaves = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + moznosti.length) % moznosti.length
    zmen(moznosti[n].id)
    ref.current?.querySelectorAll<HTMLButtonElement>('[role=tab]')[n]?.focus()
  }
  return (
    <div ref={ref} role="tablist" aria-label={label} className="flex flex-wrap gap-1.5">
      {moznosti.map((m, i) => {
        const aktivna = m.id === hodnota
        return (
          <button
            key={m.id}
            role="tab"
            type="button"
            aria-selected={aktivna}
            tabIndex={aktivna ? 0 : -1}
            onClick={() => zmen(m.id)}
            onKeyDown={(e) => klaves(e, i)}
            className={`min-h-11 rounded-full border px-4 text-[15px] font-semibold transition-colors ${aktivna ? 'border-ink bg-ink text-surface' : 'border-line-strong bg-surface text-ink hover:bg-surface-2'}`}
          >
            {m.nazov}
            {m.pocet !== undefined && <span className={`num ml-1.5 ${aktivna ? 'opacity-80' : 'text-muted'}`}>{m.pocet}</span>}
          </button>
        )
      })}
    </div>
  )
}
