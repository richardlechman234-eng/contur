import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { useEffect, type ComponentType } from 'react'
import { LogOut, Repeat } from 'lucide-react'
import { Logo } from '../Logo'
import { DemoPas } from './DemoPas'
import { ToastOblast } from '../ui/Toast'
import { InfoSukromie } from '../Sukromie'
import { Prehliadka, type KrokPrehliadky } from '../Prehliadka'

export interface NavPolozka {
  to: string
  nazov: string
  ikona: ComponentType<{ size?: number; 'aria-hidden'?: boolean; strokeWidth?: number; className?: string }>
  koniec?: boolean
  popis?: string
  tour?: string
}
export interface NavSkupina {
  nazov: string
  polozky: NavPolozka[]
}

interface Props {
  spodna: NavPolozka[]
  skupiny: NavSkupina[]
  rola: string
  domov: string
  prepnut: { to: string; text: string }
  prehliadka?: KrokPrehliadky[]
}

function jeAktivna(p: NavPolozka, pathname: string) {
  return p.koniec ? pathname === p.to : pathname === p.to || pathname.startsWith(`${p.to}/`)
}

/** Rozloženie aplikácie: mobil = spodná lišta, počítač = bočný panel so skupinami. */
export function AppRozlozenie({ spodna, skupiny, rola, domov, prepnut, prehliadka }: Props) {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('obsah')?.focus({ preventScroll: true })
  }, [pathname])

  // „Viac“ (posledná položka) svieti, keď stránka nepatrí žiadnej inej položke spodnej lišty
  const aktivnaSpodna = spodna.findIndex((p, i) => i < spodna.length - 1 && jeAktivna(p, pathname))
  const indexAktivnej = aktivnaSpodna >= 0 ? aktivnaSpodna : spodna.length - 1

  return (
    <div className="min-h-dvh lg:pl-64">
      <a href="#obsah" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">Preskočiť na obsah</a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface lg:flex netlacit">
        <div className="px-5 pt-4 pb-3">
          <Link to={domov} aria-label="Nájomko – domov" className="inline-flex min-h-11 items-center"><Logo /></Link>
          <p className="text-sm text-muted">Ste v deme ako: <strong className="text-ink">{rola}</strong></p>
          <Link to={prepnut.to} className="mt-2 flex min-h-11 items-center gap-2 rounded-[10px] border border-line-strong px-3 text-base font-semibold hover:bg-surface-2"><Repeat size={18} aria-hidden /> {prepnut.text}</Link>
        </div>
        <nav aria-label="Hlavná navigácia" className="flex-1 overflow-y-auto px-3 pb-4">
          {skupiny.map((s) => (
            <div key={s.nazov} className="mt-3 first:mt-1">
              {skupiny.length > 1 && <p className="px-3 pb-1 text-[13px] font-bold tracking-wide text-muted uppercase">{s.nazov}</p>}
              <ul className="space-y-0.5">
                {s.polozky.map((p) => (
                  <li key={p.to}>
                    <NavLink
                      to={p.to}
                      end={p.koniec}
                      data-tour={p.tour}
                      className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-base font-medium ${isActive ? 'bg-accent-soft font-semibold text-accent-ink' : 'text-ink hover:bg-surface-2'}`}
                    >
                      <p.ikona size={20} aria-hidden />
                      {p.nazov}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-line p-3">
          <Link to="/" className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-base text-muted hover:bg-surface-2"><LogOut size={20} aria-hidden /> Odísť z dema</Link>
        </div>
      </aside>

      <DemoPas />
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-line bg-surface/95 px-4 py-1.5 backdrop-blur lg:hidden netlacit">
        <Link to={domov} aria-label="Nájomko – domov" className="inline-flex min-h-11 items-center"><Logo /></Link>
        <Link to={prepnut.to} className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border border-line-strong px-3 text-base font-semibold whitespace-nowrap"><Repeat size={16} aria-hidden /> <span className="sm:hidden">{prepnut.text.replace('Pozrieť ako', 'Ako')}</span><span className="hidden sm:inline">{prepnut.text}</span></Link>
      </header>

      <main id="obsah" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pt-5 pb-[calc(96px+env(safe-area-inset-bottom))] outline-none sm:px-6 lg:px-10 lg:pt-8 lg:pb-12">
        <Outlet />
      </main>

      <nav aria-label="Hlavná navigácia (mobil)" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden netlacit">
        <ul className="grid grid-cols-5">
          {spodna.map((p, i) => {
            const aktivna = i === indexAktivnej
            return (
              <li key={p.to}>
                <Link
                  to={p.to}
                  data-tour={p.tour ? `${p.tour}-m` : undefined}
                  aria-current={aktivna ? 'page' : undefined}
                  className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold ${aktivna ? 'text-accent-ink' : 'text-muted'}`}
                >
                  <span className={`grid h-7 w-12 place-items-center rounded-full ${aktivna ? 'bg-accent-soft' : ''}`}>
                    <p.ikona size={22} aria-hidden strokeWidth={aktivna ? 2.4 : 2} />
                  </span>
                  {p.nazov}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      {prehliadka && <Prehliadka kroky={prehliadka} />}
      <InfoSukromie nadNavigaciou />
      <ToastOblast />
    </div>
  )
}
