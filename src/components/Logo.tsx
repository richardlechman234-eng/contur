/**
 * Logo Nájomko: strieška domu z troch vrstevníc (rovnaký motív ako dekor Vrstevnice).
 * Pri zmene upravte CESTY_LOGA a public/favicon.svg, potom `node scripts/ikony.mjs` (PNG ikony).
 */
export const CESTY_LOGA = ['M4 27V15L16 5l12 10v12', 'M9.5 27v-8.5L16 13l6.5 5.5V27', 'M14.6 27v-5.2a1.4 1.4 0 0 1 2.8 0V27']

export function LogoZnak({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className} stroke="var(--accent)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4">
      {CESTY_LOGA.map((d) => (
        <path key={d} d={d} />
      ))}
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
