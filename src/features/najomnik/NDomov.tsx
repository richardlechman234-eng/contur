import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Wrench, Gauge, MessageSquare, FileText, ChevronRight } from 'lucide-react'
import { useNajomnik } from './useNajomnik'
import { predpisySoStavom, udajeQr } from '../../data/selektory'
import { dnes } from '../../domain/datumy'
import { eur, mesiac, datum } from '../../domain/format'
import { Karta } from '../../components/ui/Karta'
import { Prazdne } from '../../components/ui/Stavy'
import { QrPlatba } from '../../components/QrPlatba'
import { StitokPredpisu } from '../../components/StitokPredpisu'
import { Vrstevnice } from '../../components/Vrstevnice'

export default function NDomov() {
  const { db, najomnik, byt } = useNajomnik()
  const den = useMemo(() => dnes(), [])
  const predpisy = useMemo(
    () => (najomnik ? predpisySoStavom(db, den, (p) => p.najomnikId === najomnik.id).sort((a, b) => a.predpis.mesiac.localeCompare(b.predpis.mesiac)) : []),
    [db, den, najomnik],
  )
  const najblizsi = predpisy.find((x) => x.stav.typ !== 'zaplatene')
  const qr = useMemo(() => (najblizsi ? udajeQr(db, najblizsi.predpis) : null), [db, najblizsi])
  const poruchy = db.poruchy.filter((p) => p.bytId === byt?.id && p.stav !== 'hotovo')

  if (!najomnik) return <Prazdne nadpis="Žiadny aktívny nájom" text="V deme nie je aktívny nájomník. Obnovte demo dáta." />

  const akcie = [
    { to: '/najomnik/porucha', nazov: 'Nahlásiť poruchu', ikona: Wrench },
    { to: '/najomnik/merace', nazov: 'Zadať stav meračov', ikona: Gauge },
    { to: '/najomnik/spravy', nazov: 'Napísať prenajímateľovi', ikona: MessageSquare },
    { to: '/najomnik/dokumenty', nazov: 'Moja zmluva', ikona: FileText },
  ]

  return (
    <div className="space-y-6">
      <header className="relative -mx-4 -mt-5 overflow-hidden border-b border-line bg-surface px-4 py-6 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-0 lg:rounded-card lg:border lg:px-10">
        <Vrstevnice className="pointer-events-none absolute -top-16 -right-40 w-[600px] opacity-60" />
        <div className="relative">
          <p className="text-muted">{byt?.adresa}, {byt?.mesto}</p>
          <h1 className="mt-1 text-[28px] font-extrabold">Dobrý deň, {najomnik.meno.split(' ')[0]}</h1>
        </div>
      </header>

      <section aria-labelledby="platba-h">
        <Karta className="p-4 sm:p-5">
          {najblizsi && qr ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 id="platba-h" className="text-lg font-bold">Najbližšia platba: {mesiac(najblizsi.predpis.mesiac)}</h2>
                <StitokPredpisu stav={najblizsi.stav} />
              </div>
              <QrPlatba udaje={qr} ukazkovy={db.prenajimatel.ibanUkazkovy} />
            </>
          ) : (
            <div><h2 id="platba-h" className="text-lg font-bold">Všetko máte zaplatené</h2><p className="text-muted">Ďakujeme. Ďalší predpis sa zobrazí tu.</p></div>
          )}
        </Karta>
      </section>

      <nav aria-label="Rýchle akcie">
        <ul className="grid grid-cols-2 gap-3">
          {akcie.map((a) => (
            <li key={a.to}>
              <Link to={a.to} className="flex min-h-24 flex-col justify-between rounded-card border border-line bg-surface p-4 font-semibold hover:border-line-strong">
                <a.ikona size={24} className="text-accent-ink" aria-hidden />
                {a.nazov}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {poruchy.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-bold">Vaše nahlásené poruchy</h2>
          {poruchy.map((p) => (
            <Link key={p.id} to="/najomnik/porucha" className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface p-4">
              <span><span className="block font-semibold">{p.kategoria}</span><span className="text-sm text-muted">Nahlásené {datum(p.vytvorene)}</span></span>
              <span className="text-[15px] font-semibold text-warn-ink">{p.stav === 'nova' ? 'Nová' : p.stav === 'riesi-sa' ? 'Rieši sa' : 'Čaká na diel'}</span>
            </Link>
          ))}
        </section>
      )}

      <section className="space-y-2">
        <div className="flex items-end justify-between"><h2 className="font-bold">História platieb</h2><Link to="/najomnik/platby" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold text-accent-ink">Všetky <ChevronRight size={18} aria-hidden /></Link></div>
        <Karta><ul className="divide-y divide-line">
          {[...predpisy].reverse().slice(0, 4).map((x) => (
            <li key={x.predpis.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <span><span className="block font-medium capitalize">{mesiac(x.predpis.mesiac)}</span><span className="num text-sm text-muted">{eur(x.predpis.suma)}</span></span>
              <StitokPredpisu stav={x.stav} />
            </li>
          ))}
        </ul></Karta>
      </section>
    </div>
  )
}
