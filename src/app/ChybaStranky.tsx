import { isRouteErrorResponse, useRouteError, Link } from 'react-router-dom'
import { Chyba } from '../components/ui/Stavy'
import { triedyTlacidla } from '../components/ui/Button'

export function ChybaStranky() {
  const e = useRouteError()
  const text = isRouteErrorResponse(e) ? `${e.status} ${e.statusText}` : e instanceof Error ? e.message : undefined
  if (e) console.warn('Chyba stránky:', e)
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Chyba text={`Túto obrazovku sa nepodarilo zobraziť${text ? ` (${text})` : ''}. Vaše údaje zostali uložené.`} opakovat={() => window.location.reload()} />
      <Link to="/" className={triedyTlacidla('ghost', 'md', 'mt-4')}>Späť na úvod</Link>
    </div>
  )
}
