import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

const VSTUP =
  'w-full min-h-12 rounded-[12px] border border-line-strong bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 aria-[invalid=true]:border-err'

interface Spolocne {
  label: string
  napoveda?: ReactNode
  chyba?: string
}

function Obal({ id, label, napoveda, chyba, children, povinne }: Spolocne & { id: string; children: ReactNode; povinne?: boolean }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[15px] font-semibold">
        {label}
        {povinne && <span className="text-accent-ink"> *</span>}
      </label>
      {children}
      {napoveda && !chyba && <p id={`${id}-n`} className="text-sm text-muted">{napoveda}</p>}
      {chyba && <p id={`${id}-n`} className="text-sm font-medium text-err-ink" role="alert">{chyba}</p>}
    </div>
  )
}

export function Pole({ label, napoveda, chyba, className = '', ...rest }: Spolocne & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Obal id={id} label={label} napoveda={napoveda} chyba={chyba} povinne={rest.required}>
      <input id={id} className={`${VSTUP} ${className}`} aria-invalid={!!chyba} aria-describedby={napoveda || chyba ? `${id}-n` : undefined} {...rest} />
    </Obal>
  )
}

export function Vyber({ label, napoveda, chyba, children, className = '', ...rest }: Spolocne & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Obal id={id} label={label} napoveda={napoveda} chyba={chyba} povinne={rest.required}>
      <select id={id} className={`${VSTUP} appearance-none bg-[length:20px] bg-[right_12px_center] bg-no-repeat pr-10 ${className}`} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23565c61' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} aria-invalid={!!chyba} aria-describedby={napoveda || chyba ? `${id}-n` : undefined} {...rest}>
        {children}
      </select>
    </Obal>
  )
}

export function TextovePole({ label, napoveda, chyba, className = '', ...rest }: Spolocne & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Obal id={id} label={label} napoveda={napoveda} chyba={chyba} povinne={rest.required}>
      <textarea id={id} className={`${VSTUP} min-h-28 py-3 leading-relaxed ${className}`} aria-invalid={!!chyba} aria-describedby={napoveda || chyba ? `${id}-n` : undefined} {...rest} />
    </Obal>
  )
}

export function Zaskrtavatko({ label, popis, className = '', ...rest }: { label: ReactNode; popis?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <div className={`flex min-h-11 items-start gap-3 py-1 ${className}`}>
      <input id={id} type="checkbox" className="mt-0.5 size-6 shrink-0 cursor-pointer accent-[var(--accent)]" {...rest} />
      <label htmlFor={id} className="cursor-pointer pt-0.5">
        <span className="font-medium">{label}</span>
        {popis && <span className="block text-sm text-muted">{popis}</span>}
      </label>
    </div>
  )
}
