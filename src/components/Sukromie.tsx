import { useState } from 'react'
import { Link } from 'react-router-dom'
import { citaj, zapis, vymazVsetkyUdajeDema } from '../config/ulozisko'
import { Tlacidlo } from './ui/Button'
import { Dialog } from './ui/Dialog'

/** Informačný pruh pri prvej návšteve. Nie je to súhlas – nesledujeme vás, preto nie je čo odsúhlasiť. */
export function InfoSukromie({ nadNavigaciou = false }: { nadNavigaciou?: boolean }) {
  const [videne, setVidene] = useState(() => citaj('najomko-info-sukromie') === '1')
  if (videne) return null
  return (
    <div role="region" aria-label="Informácia o súkromí" className={`fixed inset-x-0 z-40 px-3 netlacit ${nadNavigaciou ? 'bottom-[calc(76px+env(safe-area-inset-bottom))] lg:bottom-4' : 'bottom-[max(12px,env(safe-area-inset-bottom))]'}`}>
      <div className="mx-auto flex max-w-xl items-center gap-3 rounded-card border border-line bg-surface px-4 py-2.5 shadow-lg lg:ml-auto lg:mr-4">
        <p className="flex-1 text-base">
          Nepoužívame cookies na sledovanie ani reklamu.{' '}
          <Link to="/pravne/cookies" className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline underline-offset-4">Viac</Link>
        </p>
        <Tlacidlo velkost="sm" varianta="secondary" onClick={() => { zapis('najomko-info-sukromie', '1'); setVidene(true) }}>Rozumiem</Tlacidlo>
      </div>
    </div>
  )
}

/** „Nastavenia súkromia“ – nie je čo nastavovať, len vymazať údaje dema. */
export function NastaveniaSukromia({ className = '' }: { className?: string }) {
  const [otvorene, setOtvorene] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOtvorene(true)} className={className}>Nastavenia súkromia</button>
      {otvorene && (
        <Dialog
          otvoreny
          zatvor={() => setOtvorene(false)}
          nadpis="Nastavenia súkromia"
          paticka={
            <>
              <Tlacidlo varianta="secondary" onClick={() => setOtvorene(false)}>Zavrieť</Tlacidlo>
              <Tlacidlo varianta="danger" onClick={() => { vymazVsetkyUdajeDema(); window.location.reload() }}>Vymazať údaje dema</Tlacidlo>
            </>
          }
        >
          <div className="space-y-3">
            <p>Nie je čo nastavovať. Nájomko nepoužíva cookies na sledovanie, reklamu ani analytiku.</p>
            <p>Demo si ukladá údaje len vo vašom prehliadači. Môžete ich kedykoľvek vymazať, demo sa potom načíta odznova.</p>
            <Link to="/pravne/cookies" className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline underline-offset-4" onClick={() => setOtvorene(false)}>Čo presne ukladáme</Link>
          </div>
        </Dialog>
      )}
    </>
  )
}
