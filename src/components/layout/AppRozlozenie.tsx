import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { useEffect, type ComponentType } from 'react'
import { LogOut } from 'lucide-react'
import { Logo } from '../Logo'
import { DemoPas } from './DemoPas'
import { ToastOblast } from '../ui/Toast'

export interface NavPolozka {
  to: string
  nazov: string
  ikona: ComponentType<{ size?: number; 'aria-hidden'?: boolean; strokeWidth?: number }>
  koniec?: boolean
}

interface Props {
  spodna: NavPolozka[]
  bocna: NavPolozka[]
  rola: string
  domov: string
}

/** Rozloženie aplikácie: mobil = spodná lišta, počítač = bočný panel. */
export function AppRozlozenie({ spodna, bocna, rola, domov }: Props) {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('obsah')?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="min-h-dvh lg:pl-64">
      <a href="#obsah" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">Preskočiť na obsah</a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface lg:flex netlacit">
        <div className="px-5 pt-5 pb-4">
          <Link to={domov} aria-label="Contur – domov" className="inline-flex min-h-11 items-center"><Logo /></Link>
          <p className="mt-1 text-sm text-muted">{rola}</p>
        </div>
        <nav aria-label="Hlavná navigácia" className="flex-1 overflow-y-auto px-3 pb-4">
          <ul className="space-y-0.5">
            {bocna.map((p) => (
              <li key={p.to}>
                <NavLink
                  to={p.to}
                  end={p.koniec}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] font-medium ${isActive ? 'bg-accent-soft text-accent-ink font-semibold' : 'text-ink hover:bg-surface-2'}`
                  }
                >
                  <p.ikona size={20} aria-hidden />
                  {p.nazov}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-line p-3">
          <Link to="/" className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] text-muted hover:bg-surface-2">
            <LogOut size={20} aria-hidden /> Odísť z dema
          </Link>
        </div>
      </aside>

      <DemoPas />
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface/95 px-4 py-2.5 backdrop-blur lg:hidden netlacit">
        <Link to={domov} aria-label="Contur – domov" className="inline-flex min-h-11 items-center"><Logo /></Link>
        <span className="text-sm text-muted">{rola}</span>
      </header>

      <main id="obsah" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pt-5 pb-[calc(96px+env(safe-area-inset-bottom))] outline-none sm:px-6 lg:px-10 lg:pt-8 lg:pb-12">
        <Outlet />
      </main>

      <nav aria-label="Hlavná navigácia" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden netlacit">
        <ul className="grid grid-cols-5">
          {spodna.map((p) => (
            <li key={p.to}>
              <NavLink
                to={p.to}
                end={p.koniec}
                className={({ isActive }) =>
                  `flex min-h-16 flex-col items-center justify-center gap-0.5 text-[12px] font-semibold ${isActive ? 'text-accent-ink' : 'text-muted'}`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`grid h-7 w-12 place-items-center rounded-full ${isActive ? 'bg-accent-soft' : ''}`}>
                      <p.ikona size={22} aria-hidden strokeWidth={isActive ? 2.4 : 2} />
                    </span>
                    {p.nazov}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <ToastOblast />
    </div>
  )
}
