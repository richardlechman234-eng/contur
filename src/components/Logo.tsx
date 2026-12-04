/**
 * Logo Nájomko: kľúč, ktorého hlava má tvar domčeka (nájom = odovzdanie kľúčov od bývania).
 * Dočasné logo – zmeníte ho tu (LogoZnak) a v public/ikona.svg.
 */
export const CESTY_LOGA = ['M3.5 15.5 10.5 8.5l7 7V25h-14z', 'M17.5 20.5H29M24.6 20.5v3.6M28 20.5v2.6']

export function LogoZnak({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className} stroke="var(--accent)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4">
      <path d={CESTY_LOGA[0]} />
      <circle cx="10.5" cy="18.6" r="2.1" />
      <path d={CESTY_LOGA[1]} />
    </svg>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoZnak />
      <span className="font-display text-[22px] font-extrabold tracking-tight text-ink">Nájomko</span>
    </span>
  )
}
