import type { HTMLAttributes, ReactNode } from 'react'

export function Karta({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-card border border-line bg-surface ${className}`} {...rest}>
      {children}
    </div>
  )
}

export function Sekcia({ nadpis, akcia, children, className = '' }: { nadpis: string; akcia?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`space-y-3 ${className}`}>
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-lg font-bold">{nadpis}</h2>
        {akcia}
      </div>
      {children}
    </section>
  )
}

export function Hlavicka({ nadpis, popis, akcie }: { nadpis: string; popis?: ReactNode; akcie?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[26px] leading-tight font-extrabold sm:text-3xl">{nadpis}</h1>
        {popis && <p className="mt-1 text-muted">{popis}</p>}
      </div>
      {akcie && <div className="flex flex-wrap gap-2">{akcie}</div>}
    </header>
  )
}

export function Udaj({ nazov, hodnota, className = '' }: { nazov: string; hodnota: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-sm text-muted">{nazov}</dt>
      <dd className="font-medium">{hodnota}</dd>
    </div>
  )
}
