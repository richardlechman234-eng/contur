import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Logo } from '../Logo'
import { DemoPas } from './DemoPas'
import { ToastOblast } from '../ui/Toast'
import { InfoSukromie, NastaveniaSukromia } from '../Sukromie'
import { triedyTlacidla } from '../ui/Button'

const ODKAZY = [
  { id: 'ako', nazov: 'Ako to funguje' },
  { id: 'cennik', nazov: 'Cenník' },
  { id: 'sukromie', nazov: 'Súkromie' },
]

/** Posun na sekciu úvodnej stránky (aj z inej stránky). */
export function usePrechodNaSekciu() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return (id: string) => {
    if (pathname === '/') document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    else navigate('/', { state: { sekcia: id } })
  }
}

export function VerejneRozlozenie({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false)
  const prejdi = usePrechodNaSekciu()
  const { state } = useLocation()
  useEffect(() => {
    const sekcia = (state as { sekcia?: string } | null)?.sekcia
    if (sekcia) setTimeout(() => document.getElementById(sekcia)?.scrollIntoView(), 50)
    else window.scrollTo(0, 0)
  }, [state])

  const odkaz = 'inline-flex min-h-11 items-center rounded-lg px-3 text-base font-medium hover:bg-surface-2'
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <a href="#obsah" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">Preskočiť na obsah</a>
      <DemoPas />
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <Link to="/" aria-label="Nájomko – úvod" className="inline-flex min-h-11 items-center"><Logo /></Link>
          <nav aria-label="Hlavná" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {ODKAZY.map((o) => <li key={o.id}><button type="button" className={odkaz} onClick={() => prejdi(o.id)}>{o.nazov}</button></li>)}
              <li className="ml-2"><Link to="/app" className={triedyTlacidla('primary', 'sm')}>Vyskúšať demo</Link></li>
            </ul>
          </nav>
          <button type="button" className="grid size-11 place-items-center rounded-lg hover:bg-surface-2 md:hidden" aria-expanded={menu} aria-controls="mobilne-menu" aria-label={menu ? 'Zavrieť menu' : 'Otvoriť menu'} onClick={() => setMenu(!menu)}>
            {menu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {menu && (
          <nav id="mobilne-menu" aria-label="Hlavná" className="border-t border-line px-4 pb-4 md:hidden">
            <ul className="flex flex-col py-2">
              {ODKAZY.map((o) => <li key={o.id}><button type="button" className={`${odkaz} w-full text-lg`} onClick={() => { setMenu(false); prejdi(o.id) }}>{o.nazov}</button></li>)}
            </ul>
            <Link to="/app" className={triedyTlacidla('primary', 'lg', 'w-full')}>Vyskúšať demo</Link>
          </nav>
        )}
      </header>
      <main id="obsah" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div><Logo /><p className="mt-1 text-sm text-muted">Kancelária prenajímateľa v jednej aplikácii.</p></div>
          <nav aria-label="Právne informácie">
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-base">
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/pravne/podmienky">Podmienky</Link></li>
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/pravne/sukromie">Ochrana osobných údajov</Link></li>
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/pravne/cookies">Cookies</Link></li>
              <li><NastaveniaSukromia className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" /></li>
            </ul>
          </nav>
        </div>
      </footer>
      <InfoSukromie />
      <ToastOblast />
    </div>
  )
}
