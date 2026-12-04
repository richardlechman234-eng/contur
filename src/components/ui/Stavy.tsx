import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import { Vrstevnice } from '../Vrstevnice'
import { Tlacidlo } from './Button'

export function Prazdne({ nadpis, text, akcia }: { nadpis: string; text?: ReactNode; akcia?: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-card border border-dashed border-line-strong bg-surface px-5 py-10 text-center">
      <Vrstevnice className="pointer-events-none absolute -top-10 left-1/2 w-[520px] -translate-x-1/2 opacity-70" />
      <div className="relative">
        <h3 className="text-lg font-bold">{nadpis}</h3>
        {text && <p className="mx-auto mt-1 max-w-sm text-muted">{text}</p>}
        {akcia && <div className="mt-4 flex justify-center">{akcia}</div>}
      </div>
    </div>
  )
}

export function Chyba({ text, opakovat }: { text?: string; opakovat?: () => void }) {
  return (
    <div role="alert" className="rounded-card border border-err/30 bg-err-soft px-5 py-6">
      <div className="flex gap-3">
        <TriangleAlert className="mt-0.5 shrink-0 text-err-ink" size={22} aria-hidden />
        <div>
          <h3 className="font-bold text-err-ink">Niečo sa nepodarilo</h3>
          <p className="mt-1">{text ?? 'Skúste to znova. Ak problém pretrváva, obnovte demo dáta v Nastaveniach.'}</p>
          {opakovat && <Tlacidlo varianta="secondary" className="mt-3" onClick={opakovat}>Skúsiť znova</Tlacidlo>}
        </div>
      </div>
    </div>
  )
}

export function Nacitavanie({ riadkov = 3 }: { riadkov?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-live="polite">
      <span className="sr-only">Načítavam…</span>
      <div className="h-8 w-48 animate-pulse rounded-lg bg-line" />
      {Array.from({ length: riadkov }, (_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-card bg-surface border border-line" />
      ))}
    </div>
  )
}

export function Upozornenie({ ton = 'warn', children, className = '' }: { ton?: 'warn' | 'info' | 'err' | 'ok'; children: ReactNode; className?: string }) {
  const t = {
    warn: 'bg-warn-soft text-warn-ink border-warn/25',
    info: 'bg-surface-2 text-ink border-line',
    err: 'bg-err-soft text-err-ink border-err/25',
    ok: 'bg-ok-soft text-ok-ink border-ok/25',
  }[ton]
  return <div className={`rounded-[12px] border px-4 py-3 text-[15px] ${t} ${className}`}>{children}</div>
}
