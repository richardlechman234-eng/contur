import type { ReactNode } from 'react'

export type Ton = 'neutral' | 'ok' | 'warn' | 'err' | 'accent'
const TONY: Record<Ton, string> = {
  neutral: 'bg-surface-2 text-muted border-line',
  ok: 'bg-ok-soft text-ok-ink border-transparent',
  warn: 'bg-warn-soft text-warn-ink border-transparent',
  err: 'bg-err-soft text-err-ink border-transparent',
  accent: 'bg-accent-soft text-accent-ink border-transparent',
}

export function Stitok({ ton = 'neutral', children, className = '' }: { ton?: Ton; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[13px] font-semibold whitespace-nowrap ${TONY[ton]} ${className}`}>
      {children}
    </span>
  )
}
