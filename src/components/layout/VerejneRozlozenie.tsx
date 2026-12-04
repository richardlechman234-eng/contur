import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../Logo'
import { DemoPas } from './DemoPas'
import { ToastOblast } from '../ui/Toast'

export function VerejneRozlozenie({ children, navigacia }: { children: ReactNode; navigacia?: ReactNode }) {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <a href="#obsah" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">Preskočiť na obsah</a>
      <DemoPas />
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Contur – úvod" className="inline-flex min-h-11 items-center"><Logo /></Link>
          {navigacia}
        </div>
      </header>
      <main id="obsah" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-[15px] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div><Logo /><p className="mt-1 text-sm text-muted">Kancelária prenajímateľa v jednej aplikácii.</p></div>
          <nav aria-label="Právne informácie">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/pravne/podmienky">Podmienky</Link></li>
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/pravne/sukromie">Ochrana osobných údajov</Link></li>
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/pravne/cookies">Cookies</Link></li>
            </ul>
          </nav>
        </div>
      </footer>
      <ToastOblast />
    </div>
  )
}
