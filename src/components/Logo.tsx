/** Logo Nájomko: písmeno C z troch vrstevníc. */
export function LogoZnak({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className} stroke="var(--accent)" strokeLinecap="round" strokeWidth="2.4">
      <path d="M26.4 8.6C23 4.8 17.4 3.3 12.2 5.1 6.4 7.2 3.5 13.3 4.4 19c.9 5.8 6 9.8 11.9 9.6 4-.1 7.4-1.9 9.9-4.8" />
      <path d="M22.3 11.8c-2.1-2.2-5.4-3-8.3-1.8-3.6 1.5-5.3 5.4-4.6 9 .7 3.4 3.8 5.7 7.3 5.4 2.3-.2 4.1-1.3 5.4-3" />
      <path d="M18.5 15c-1.3-1-3.2-1-4.4.2-1.3 1.3-1.3 3.6 0 4.8 1.1 1.1 2.9 1.1 4.2.1" />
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
