import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Wrench,
  Gauge,
  MessageSquare,
  FileText,
  ChevronRight,
  ChevronDown,
  CircleCheck,
} from 'lucide-react'
import { useNajomnik } from './useNajomnik'
import { useDb } from '../../store/databaza'
import { predpisySoStavom, udajeQr } from '../../data/selektory'
import { dnes, teraz } from '../../domain/datumy'
import { eur, mesiac, datum } from '../../domain/format'
import { noveId } from '../../domain/id'
import { Karta } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Zaskrtavatko } from '../../components/ui/Pole'
import { Prazdne } from '../../components/ui/Stavy'
import { QrPlatba } from '../../components/QrPlatba'
import { StitokPredpisu } from '../../components/StitokPredpisu'
import { Vrstevnice } from '../../components/Vrstevnice'
import { Vysvetlivka } from '../../components/ui/Vysvetlivka'

export default function NDomov() {
  const { db, najomnik, byt } = useNajomnik()
  const zmen = useDb((s) => s.zmen)
  const den = useMemo(() => dnes(), [])
  const [oznamit, setOznamit] = useState(false)
  const predpisy = useMemo(
    () =>
      najomnik
        ? predpisySoStavom(db, den, (p) => p.najomnikId === najomnik.id).sort((a, b) =>
            a.predpis.mesiac.localeCompare(b.predpis.mesiac),
          )
        : [],
    [db, den, najomnik],
  )
  const nezaplatene = predpisy.filter((x) => x.stav.typ !== 'zaplatene')
  const spolu = nezaplatene.reduce((s, x) => s + x.predpis.suma - x.stav.zaplatene, 0)
  const qrSpolu = useMemo(() => {
    if (nezaplatene.length === 0) return null
    const prvy = udajeQr(db, nezaplatene[0].predpis)
    if (nezaplatene.length === 1) return prvy
    return {
      ...prvy,
      suma: Math.round(spolu * 100) / 100,
      sprava: `Najom za ${nezaplatene.map((x) => mesiac(x.predpis.mesiac)).join(', ')}`.slice(
        0,
        140,
      ),
      splatnost: undefined,
    }
  }, [db, nezaplatene, spolu])
  const neoznamene = nezaplatene.filter((x) => !x.predpis.oznameneZaplatenie)
  const [vybrane, setVybrane] = useState<string[]>([])
  const poruchy = db.poruchy.filter((p) => p.bytId === byt?.id && p.stav !== 'hotovo')

  if (!najomnik)
    return (
      <Prazdne
        nadpis="Žiadny aktívny nájom"
        text="V deme nie je aktívny nájomník. Obnovte demo dáta."
      />
    )

  const akcie = [
    { to: '/najomnik/porucha', nazov: 'Nahlásiť poruchu', ikona: Wrench },
    { to: '/najomnik/merace', nazov: 'Zadať stav meračov', ikona: Gauge },
    { to: '/najomnik/spravy', nazov: 'Napísať prenajímateľovi', ikona: MessageSquare },
    { to: '/najomnik/dokumenty', nazov: 'Moja zmluva', ikona: FileText },
  ]

  const potvrdOznamenie = () => {
    const ktore = nezaplatene.filter((x) => vybrane.includes(x.predpis.id))
    if (!ktore.length) return
    const suma = ktore.reduce((s, x) => s + x.predpis.suma - x.stav.zaplatene, 0)
    zmen(
      (d) => {
        for (const x of ktore)
          d.predpisy.find((p) => p.id === x.predpis.id)!.oznameneZaplatenie = teraz()
        d.spravy.push({
          id: noveId('s-'),
          bytId: najomnik.bytId,
          vlakno: najomnik.id,
          od: 'najomnik',
          text: `Dobrý deň, oznamujem, že som zaplatil ${eur(suma)} za ${ktore.map((x) => mesiac(x.predpis.mesiac)).join(' a ')} (VS ${ktore.map((x) => x.predpis.vs).join(', ')}). Prosím o potvrdenie, keď platba príde.`,
          cas: teraz(),
        })
      },
      {
        aktivita: `Oznámil platbu ${eur(suma)}`,
        kto: `${najomnik.meno} (nájomník)`,
        toast: 'Prenajímateľ dostal oznámenie. Platbu potvrdí, keď príde na účet.',
        vratitelne: false,
      },
    )
    setOznamit(false)
  }

  return (
    <div className="space-y-6">
      <header className="relative -mx-4 -mt-5 overflow-hidden border-b border-line bg-surface px-4 py-6 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-0 lg:rounded-card lg:border">
        <Vrstevnice className="pointer-events-none absolute -top-16 -right-40 w-[600px] opacity-60" />
        <div className="relative">
          <p className="text-muted">
            {byt?.adresa}, {byt?.mesto}
          </p>
          <h1 className="mt-1 text-[28px] font-extrabold">
            Dobrý deň, {najomnik.meno.split(' ')[0]}
          </h1>
          <p className="mt-1 text-lg">
            {nezaplatene.length === 0 ? 'Všetko máte zaplatené.' : `Na zaplatenie: ${eur(spolu)}.`}
          </p>
        </div>
      </header>

      <section aria-labelledby="platba-h">
        <Karta className="p-4 sm:p-5">
          {qrSpolu ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 id="platba-h" className="text-lg font-bold">
                  {nezaplatene.length > 1
                    ? `Spolu na zaplatenie: ${eur(spolu)}`
                    : `Najbližšia platba: ${mesiac(nezaplatene[0].predpis.mesiac)}`}
                  <Vysvetlivka pojem="paybysquare" />
                </h2>
                {nezaplatene.length === 1 && (
                  <StitokPredpisu
                    stav={nezaplatene[0].stav}
                    oznamene={nezaplatene[0].predpis.oznameneZaplatenie}
                  />
                )}
              </div>
              {nezaplatene.length > 1 && (
                <p className="mb-3 text-base text-muted">
                  Jeden QR kód na všetky dlžné mesiace. Prenajímateľ platbu rozdelí od najstaršieho
                  mesiaca.
                </p>
              )}
              <QrPlatba udaje={qrSpolu} ukazkovy={db.prenajimatel.ibanUkazkovy} />
              {neoznamene.length > 0 ? (
                <Tlacidlo
                  varianta="secondary"
                  plnaSirka
                  className="mt-4"
                  ikona={<CircleCheck size={18} />}
                  onClick={() => {
                    setVybrane(neoznamene.map((x) => x.predpis.id))
                    setOznamit(true)
                  }}
                >
                  Už som zaplatil
                </Tlacidlo>
              ) : (
                <p className="mt-4 rounded-[12px] bg-accent-soft px-3 py-2 text-base text-accent-ink">
                  Platbu ste oznámili. Prenajímateľ ju potvrdí, keď príde na účet.
                </p>
              )}
            </>
          ) : (
            <div>
              <h2 id="platba-h" className="text-lg font-bold">
                Všetko máte zaplatené
              </h2>
              <p className="text-muted">Ďakujeme. Ďalší predpis sa zobrazí tu.</p>
            </div>
          )}
        </Karta>
      </section>

      {nezaplatene.length > 1 && (
        <section aria-labelledby="rozpis-h" className="space-y-2">
          <h2 id="rozpis-h" className="font-bold">
            Rozpis po mesiacoch
          </h2>
          {nezaplatene.map((x) => (
            <details
              key={x.predpis.id}
              className="group rounded-card border border-line bg-surface"
            >
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-4 py-2">
                <span>
                  <span className="block font-semibold capitalize">{mesiac(x.predpis.mesiac)}</span>
                  <span className="num text-sm text-muted">
                    {eur(x.predpis.suma - x.stav.zaplatene)} · splatné {datum(x.predpis.splatnost)}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <StitokPredpisu stav={x.stav} oznamene={x.predpis.oznameneZaplatenie} />
                  <ChevronDown
                    size={18}
                    aria-hidden
                    className="text-muted transition-transform group-open:rotate-180"
                  />
                </span>
              </summary>
              <div className="border-t border-line p-4">
                <QrPlatba
                  udaje={udajeQr(db, x.predpis)}
                  ukazkovy={db.prenajimatel.ibanUkazkovy}
                  kompaktne
                />
              </div>
            </details>
          ))}
        </section>
      )}

      <nav aria-label="Rýchle akcie">
        <ul className="grid grid-cols-2 gap-3">
          {akcie.map((a) => (
            <li key={a.to}>
              <Link
                to={a.to}
                className="flex min-h-24 flex-col justify-between rounded-card border border-line bg-surface p-4 font-semibold hover:border-line-strong hover:bg-surface-2"
              >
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
            <Link
              key={p.id}
              to="/najomnik/porucha"
              className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface p-4"
            >
              <span>
                <span className="block font-semibold">{p.kategoria}</span>
                <span className="text-sm text-muted">Nahlásené {datum(p.vytvorene)}</span>
              </span>
              <span className="text-base font-semibold text-warn-ink">
                {p.stav === 'nova' ? 'Nová' : p.stav === 'riesi-sa' ? 'Rieši sa' : 'Čaká na diel'}
              </span>
            </Link>
          ))}
        </section>
      )}

      <section className="space-y-2">
        <div className="flex items-end justify-between">
          <h2 className="font-bold">História platieb</h2>
          <Link
            to="/najomnik/platby"
            className="inline-flex min-h-11 items-center gap-1 text-base font-semibold text-accent-ink"
          >
            Všetky <ChevronRight size={18} aria-hidden />
          </Link>
        </div>
        <Karta>
          <ul className="divide-y divide-line">
            {[...predpisy]
              .reverse()
              .slice(0, 4)
              .map((x) => (
                <li
                  key={x.predpis.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <span>
                    <span className="block font-medium capitalize">{mesiac(x.predpis.mesiac)}</span>
                    <span className="num text-sm text-muted">{eur(x.predpis.suma)}</span>
                  </span>
                  <StitokPredpisu stav={x.stav} oznamene={x.predpis.oznameneZaplatenie} />
                </li>
              ))}
          </ul>
        </Karta>
      </section>

      {oznamit && (
        <Dialog
          otvoreny
          zatvor={() => setOznamit(false)}
          nadpis="Oznámiť platbu"
          paticka={
            <>
              <Tlacidlo varianta="secondary" onClick={() => setOznamit(false)}>
                Zrušiť
              </Tlacidlo>
              <Tlacidlo onClick={potvrdOznamenie} disabled={!vybrane.length}>
                Oznámiť prenajímateľovi
              </Tlacidlo>
            </>
          }
        >
          <p className="mb-3">Za ktoré mesiace ste zaplatili?</p>
          {neoznamene.map((x) => (
            <Zaskrtavatko
              key={x.predpis.id}
              label={`${mesiac(x.predpis.mesiac)} – ${eur(x.predpis.suma - x.stav.zaplatene)}`}
              checked={vybrane.includes(x.predpis.id)}
              onChange={(e) =>
                setVybrane((v) =>
                  e.target.checked ? [...v, x.predpis.id] : v.filter((i) => i !== x.predpis.id),
                )
              }
            />
          ))}
          <p className="mt-3 text-sm text-muted">
            Prenajímateľ dostane správu. Za zaplatené sa platba označí, až keď ju potvrdí.
          </p>
        </Dialog>
      )}
    </div>
  )
}
