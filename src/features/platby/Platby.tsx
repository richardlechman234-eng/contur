import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Upload, Bell, Plus, Printer } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { predpisySoStavom, udajeQr } from '../../data/selektory'
import { textPripomienky } from '../../data/texty'
import { dnes, teraz, mesiacZ, posunMesiac } from '../../domain/datumy'
import { eur, datum, datumCas, mesiac, cislo, dni } from '../../domain/format'
import { noveId } from '../../domain/id'
import { vytvorPredpis, urokZOmeskania, type StavPredpisu } from '../../domain/vypocty/predpis'
import { nacitajCsv, rozdelPlatbu, sparujPlatby, type VysledokParovania } from '../../domain/vypocty/parovanie'
import type { Predpis } from '../../domain/typy'
import { Hlavicka, Karta } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Zalozky } from '../../components/ui/Zalozky'
import { Dialog } from '../../components/ui/Dialog'
import { Pole, TextovePole, Vyber } from '../../components/ui/Pole'
import { Prazdne, Upozornenie } from '../../components/ui/Stavy'
import { Stitok } from '../../components/ui/Stitok'
import { QrPlatba } from '../../components/QrPlatba'
import { Vysvetlivka } from '../../components/ui/Vysvetlivka'
import { StitokPredpisu } from '../../components/StitokPredpisu'
import { TlacovyDokument } from '../../components/Tlac'

type Zalozka = 'predpisy' | 'import' | 'nesparovane' | 'pripomienky'

export default function Platby() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const den = useMemo(() => dnes(), [])
  const [params, setParams] = useSearchParams()
  const m = params.get('m') ?? mesiacZ(den)
  const [zalozka, setZalozka] = useState<Zalozka>('predpisy')
  const [detail, setDetail] = useState<string | null>(() => params.get('p'))

  const zoznam = useMemo(() => predpisySoStavom(db, den, (p) => p.mesiac === m), [db, den, m])
  const meskajuceStarsie = useMemo(
    () =>
      predpisySoStavom(db, den, (p) => p.mesiac < m).filter(
        (x) => x.stav.typ === 'meska' || x.stav.typ === 'ciastocne',
      ),
    [db, den, m],
  )
  const nesparovane = db.platby.filter((p) => !p.predpisId)
  const predpisane = zoznam.reduce((s, x) => s + x.predpis.suma, 0)
  const prijate = zoznam.reduce((s, x) => s + Math.min(x.stav.zaplatene, x.predpis.suma), 0)

  const chybajuce = db.zmluvy.filter(
    (z) =>
      z.stav === 'podpisana' &&
      z.od.slice(0, 7) <= m &&
      (!z.do || z.do.slice(0, 7) >= m) &&
      !db.predpisy.some((p) => p.zmluvaId === z.id && p.mesiac === m),
  )

  const vytvorPredpisy = () =>
    zmen(
      (d) => {
        for (const z of chybajuce) {
          const byt = d.byty.find((b) => b.id === z.bytId)
          d.predpisy.push(vytvorPredpis(z, m, byt?.cislo ?? '000'))
        }
      },
      {
        aktivita: `Vytvoril predpisy na ${mesiac(m)} (${chybajuce.length})`,
        toast: `Predpisy na ${mesiac(m)} sú vytvorené.`,
      },
    )

  const zmenMesiac = (n: number) => setParams({ m: posunMesiac(m, n) }, { replace: true })
  const vybrany = detail ? db.predpisy.find((p) => p.id === detail) : undefined

  return (
    <div className="space-y-5">
      <Hlavicka nadpis="Platby" popis={<>Kto čo má tento mesiac zaplatiť a čo už prišlo. Každý mesiac vznikne predpis<Vysvetlivka pojem="predpis" /> s QR kódom.</>} />

      <Zalozky
        label="Časti platieb"
        hodnota={zalozka}
        zmen={setZalozka}
        moznosti={[
          { id: 'predpisy', nazov: 'Kto čo má zaplatiť' },
          { id: 'import', nazov: 'Import výpisu' },
          { id: 'nesparovane', nazov: 'Nespárované', pocet: nesparovane.length },
          { id: 'pripomienky', nazov: 'Pripomienky', pocet: db.pripomienky.length },
        ]}
      />

      {zalozka === 'predpisy' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 rounded-card border border-line bg-surface p-1.5">
            <button
              type="button"
              onClick={() => zmenMesiac(-1)}
              className="grid size-11 place-items-center rounded-[10px] hover:bg-surface-2"
              aria-label="Predchádzajúci mesiac"
            >
              <ChevronLeft size={22} />
            </button>
            <h2 className="text-lg font-bold capitalize" aria-live="polite">
              {mesiac(m)}
            </h2>
            <button
              type="button"
              onClick={() => zmenMesiac(1)}
              className="grid size-11 place-items-center rounded-[10px] hover:bg-surface-2"
              aria-label="Nasledujúci mesiac"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          <dl className="grid grid-cols-3 gap-2 text-center">
            <Suhrn nazov="Predpísané" hodnota={eur(predpisane, 0)} />
            <Suhrn nazov="Prijaté" hodnota={eur(prijate, 0)} ton="ok" />
            <Suhrn
              nazov="Chýba"
              hodnota={eur(predpisane - prijate, 0)}
              ton={predpisane - prijate > 0 ? 'err' : undefined}
            />
          </dl>

          {chybajuce.length > 0 && (
            <Upozornenie
              ton="info"
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>
                Na {mesiac(m)} chýbajú predpisy pre {chybajuce.length}{' '}
                {chybajuce.length === 1 ? 'zmluvu' : 'zmluvy'}.
              </span>
              <Tlacidlo ikona={<Plus size={18} />} onClick={vytvorPredpisy}>
                Vytvoriť predpisy
              </Tlacidlo>
            </Upozornenie>
          )}

          {zoznam.length === 0 && chybajuce.length === 0 ? (
            <Prazdne
              nadpis={`Žiadne predpisy na ${mesiac(m)}`}
              text="V tomto mesiaci nemáte platnú nájomnú zmluvu."
            />
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {zoznam.map((x) => (
                <li key={x.predpis.id}>
                  <KartaPredpisu
                    predpis={x.predpis}
                    stav={x.stav}
                    nazov={x.najomnik?.meno ?? '—'}
                    byt={x.byt?.mesto ?? ''}
                    otvor={() => setDetail(x.predpis.id)}
                  />
                </li>
              ))}
            </ul>
          )}

          {meskajuceStarsie.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-bold text-err-ink">Nezaplatené z predchádzajúcich mesiacov</h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {meskajuceStarsie.map((x) => (
                  <li key={x.predpis.id}>
                    <KartaPredpisu
                      predpis={x.predpis}
                      stav={x.stav}
                      nazov={x.najomnik?.meno ?? '—'}
                      byt={`${x.byt?.mesto ?? ''} · ${mesiac(x.predpis.mesiac)}`}
                      otvor={() => setDetail(x.predpis.id)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {zalozka === 'import' && <ImportVypisu den={den} hotovo={() => setZalozka('nesparovane')} />}
      {zalozka === 'nesparovane' && <Nesparovane />}
      {zalozka === 'pripomienky' && <HistoriaPripomienok />}

      {vybrany && <DetailPredpisu predpis={vybrany} den={den} zavri={() => setDetail(null)} />}
    </div>
  )
}

function Suhrn({ nazov, hodnota, ton }: { nazov: string; hodnota: string; ton?: 'ok' | 'err' }) {
  return (
    <Karta className="px-2 py-3">
      <dt className="text-[13px] text-muted">{nazov}</dt>
      <dd
        className={`num mt-0.5 font-bold sm:text-lg ${ton === 'ok' ? 'text-ok-ink' : ton === 'err' ? 'text-err-ink' : ''}`}
      >
        {hodnota}
      </dd>
    </Karta>
  )
}

function KartaPredpisu({
  predpis,
  stav,
  nazov,
  byt,
  otvor,
}: {
  predpis: Predpis
  stav: StavPredpisu
  nazov: string
  byt: string
  otvor: () => void
}) {
  return (
    <button type="button" onClick={otvor} className="block w-full text-left">
      <Karta className="p-4 transition-colors hover:border-line-strong hover:bg-surface-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-bold">{nazov}</p>
            <p className="text-sm text-muted">{byt}</p>
          </div>
          <p className="num text-lg font-bold">{eur(predpis.suma)}</p>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <StitokPredpisu stav={stav} />
          <span className="num text-sm text-muted">
            VS {predpis.vs} · do {datum(predpis.splatnost)}
          </span>
        </div>
      </Karta>
    </button>
  )
}

function DetailPredpisu({
  predpis,
  den,
  zavri,
}: {
  predpis: Predpis
  den: string
  zavri: () => void
}) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const stav = predpisySoStavom(db, den, (p) => p.id === predpis.id)[0].stav
  const najomnik = db.najomnici.find((n) => n.id === predpis.najomnikId)
  const byt = db.byty.find((b) => b.id === predpis.bytId)
  const platby = db.platby.filter((p) => p.predpisId === predpis.id)
  const pripomienky = db.pripomienky.filter((p) => p.predpisId === predpis.id)
  const [rezim, setRezim] = useState<'detail' | 'platba' | 'pripomienka' | 'potvrdenie'>('detail')
  const zostava = Math.max(0, predpis.suma - stav.zaplatene)
  const [suma, setSuma] = useState(String(zostava).replace('.', ','))
  const [datumPl, setDatumPl] = useState(den)
  const [chyba, setChyba] = useState('')
  const [kanal, setKanal] = useState<'email' | 'sms'>('email')
  const [text, setText] = useState(() => textPripomienky(db, predpis.id, 'email', den))
  const meska = stav.typ === 'meska' ? stav.meskaDni : stav.typ === 'ciastocne' ? stav.meskaDni : 0
  const urok = urokZOmeskania(zostava, meska, db.nastavenia.urokPercent)
  const qr = useMemo(() => udajeQr(db, predpis), [db, predpis])

  const potvrdPlatbu = () => {
    const s = cislo(suma)
    if (!(s > 0)) return setChyba('Zadajte prijatú sumu.')
    zmen(
      (d) => {
        d.platby.push({
          id: noveId('pl-'),
          datum: datumPl,
          suma: s,
          vs: predpis.vs,
          protistrana: najomnik?.meno ?? '',
          sprava: 'Ručne potvrdené',
          predpisId: predpis.id,
          zdroj: 'rucne',
        })
      },
      {
        aktivita: `Potvrdil platbu ${eur(s)} od ${najomnik?.meno ?? ''}`,
        toast: `Platba ${eur(s)} je zapísaná.`,
      },
    )
    setRezim('detail')
  }

  const paticka =
    rezim === 'detail' ? (
      <>
        {stav.typ !== 'zaplatene' && (
          <Tlacidlo
            varianta="secondary"
            ikona={<Bell size={18} />}
            onClick={() => setRezim('pripomienka')}
          >
            Pripomienka
          </Tlacidlo>
        )}
        {stav.zaplatene > 0 && (
          <Tlacidlo
            varianta="secondary"
            ikona={<Printer size={18} />}
            onClick={() => setRezim('potvrdenie')}
          >
            Potvrdenie o platbe
          </Tlacidlo>
        )}
        {stav.typ !== 'zaplatene' && (
          <Tlacidlo onClick={() => setRezim('platba')}>Potvrdiť platbu</Tlacidlo>
        )}
      </>
    ) : rezim === 'platba' ? (
      <>
        <Tlacidlo varianta="secondary" onClick={() => setRezim('detail')}>
          Späť
        </Tlacidlo>
        <Tlacidlo onClick={potvrdPlatbu}>Zapísať platbu</Tlacidlo>
      </>
    ) : rezim === 'pripomienka' ? (
      <>
        <Tlacidlo varianta="secondary" onClick={() => setRezim('detail')}>
          Späť
        </Tlacidlo>
        <Tlacidlo
          onClick={() => {
            zmen(
              (d) => {
                d.pripomienky.push({
                  id: noveId('pp-'),
                  predpisId: predpis.id,
                  kanal,
                  text,
                  cas: teraz(),
                  automaticka: false,
                  druh: 'rucna',
                })
              },
              {
                aktivita: `Poslal pripomienku (${kanal === 'email' ? 'e-mail' : 'SMS'}) – ${najomnik?.meno ?? ''}`,
                toast: 'Pripomienka odoslaná (v deme len zaznamenaná).',
              },
            )
            setRezim('detail')
          }}
        >
          Odoslať
        </Tlacidlo>
      </>
    ) : (
      <Tlacidlo varianta="secondary" onClick={() => setRezim('detail')}>
        Späť
      </Tlacidlo>
    )

  return (
    <Dialog
      otvoreny
      zatvor={zavri}
      nadpis={`${najomnik?.meno ?? 'Predpis'} · ${mesiac(predpis.mesiac)}`}
      paticka={paticka}
      siroky
    >
      {rezim === 'detail' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <StitokPredpisu stav={stav} />
            <span className="text-sm text-muted">{byt?.nazov}</span>
          </div>
          <table className="w-full text-base">
            <caption className="sr-only">Položky predpisu</caption>
            <tbody>
              {predpis.polozky.map((p) => (
                <tr key={p.nazov} className="border-b border-line">
                  <td className="py-1.5">{p.nazov}</td>
                  <td className="num py-1.5 text-right">{eur(p.suma)}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="py-1.5">Spolu</td>
                <td className="num py-1.5 text-right">{eur(predpis.suma)}</td>
              </tr>
            </tbody>
          </table>
          {predpis.oznameneZaplatenie && stav.typ !== 'zaplatene' && (
            <Upozornenie ton="info">Nájomník oznámil platbu {datumCas(predpis.oznameneZaplatenie)}. Skontrolujte účet a potvrďte ju.</Upozornenie>
          )}
          {urok > 0 && (
            <Upozornenie>
              Úrok z omeškania za {dni(meska)} pri sadzbe{' '}
              {String(db.nastavenia.urokPercent).replace('.', ',')} % ročne:{' '}
              <strong className="num">{eur(urok)}</strong>. Sadzbu overte podľa aktuálnych predpisov
              (Nastavenia).
            </Upozornenie>
          )}
          {stav.typ !== 'zaplatene' && (
            <div>
              <h3 className="mb-3 font-bold">
                Platba cez QR kód{stav.typ === 'ciastocne' ? ' (zostatok)' : ''}
                <Vysvetlivka pojem="paybysquare" />
              </h3>
              <QrPlatba udaje={qr} ukazkovy={db.prenajimatel.ibanUkazkovy} />
            </div>
          )}
          {platby.length > 0 && (
            <div>
              <h3 className="mb-2 font-bold">Prijaté platby</h3>
              <ul className="space-y-1 text-base">
                {platby.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3">
                    <span>
                      {datum(p.datum)} · {p.zdroj === 'vypis' ? 'z výpisu' : 'ručne'}
                    </span>
                    <span className="num font-semibold text-ok-ink">{eur(p.suma)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {pripomienky.length > 0 && (
            <div>
              <h3 className="mb-2 font-bold">Odoslané pripomienky</h3>
              <ul className="space-y-1 text-base text-muted">
                {pripomienky.map((p) => (
                  <li key={p.id}>
                    {datumCas(p.cas)} · {p.kanal === 'email' ? 'e-mail' : 'SMS'}
                    {p.automaticka ? ' · automaticky' : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      {rezim === 'platba' && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            potvrdPlatbu()
          }}
        >
          <p className="text-muted">Zapíšte platbu, ktorú ste dostali na účet alebo v hotovosti.</p>
          <Pole
            label="Prijatá suma (€)"
            inputMode="decimal"
            value={suma}
            onChange={(e) => {
              setSuma(e.target.value)
              setChyba('')
            }}
            chyba={chyba}
            autoFocus
          />
          <Pole
            label="Dátum prijatia"
            type="date"
            value={datumPl}
            max={den}
            onChange={(e) => setDatumPl(e.target.value)}
          />
        </form>
      )}
      {rezim === 'pripomienka' && (
        <div className="space-y-4">
          <Zalozky
            label="Spôsob odoslania"
            hodnota={kanal}
            zmen={(k) => {
              setKanal(k)
              setText(textPripomienky(db, predpis.id, k, den))
            }}
            moznosti={[
              { id: 'email', nazov: 'E-mail' },
              { id: 'sms', nazov: 'SMS' },
            ]}
          />
          <TextovePole
            label="Text"
            rows={kanal === 'email' ? 10 : 4}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <p className="text-sm text-muted">
            Demo: nič sa neodošle, pripomienka sa len zapíše do histórie.
          </p>
        </div>
      )}
      {rezim === 'potvrdenie' && (
        <TlacovyDokument nadpis="Potvrdenie o prijatí platby" vzor={false}>
          <p>
            Potvrdzujem, že som od nájomníka <strong>{najomnik?.meno}</strong> prijal platbu
            nájomného a záloh za služby za obdobie <strong>{mesiac(predpis.mesiac)}</strong> k bytu{' '}
            {byt?.adresa}, {byt?.mesto}.
          </p>
          <table className="my-4 w-full">
            <tbody>
              {platby.map((p) => (
                <tr key={p.id} className="border-b border-[#ddd]">
                  <td className="py-1">{datum(p.datum)}</td>
                  <td className="py-1">VS {p.vs}</td>
                  <td className="num py-1 text-right font-semibold">{eur(p.suma)}</td>
                </tr>
              ))}
              <tr>
                <td className="pt-2 font-bold" colSpan={2}>
                  Spolu prijaté
                </td>
                <td className="num pt-2 text-right font-bold">{eur(stav.zaplatene)}</td>
              </tr>
            </tbody>
          </table>
          <p>
            Dňa {datum(den)}
          </p>
          <p className="mt-10 border-t border-[#999] pt-1 text-sm sm:w-64">
            {db.prenajimatel.meno}, prenajímateľ
          </p>
        </TlacovyDokument>
      )}
    </Dialog>
  )
}

function ukazkovyVypis(db: ReturnType<typeof useDb.getState>['db'], den: string): string {
  const riadky = ['Dátum;Suma;Mena;VS;Protistrana;Správa']
  const neplatene = predpisySoStavom(db, den)
    .filter((x) => x.stav.typ === 'meska' || x.stav.typ === 'caka')
    .slice(0, 3)
  const d = den.split('-').reverse().map(Number).join('.')
  neplatene.forEach((x, i) => {
    const suma = i === 1 ? x.predpis.suma - 100 : x.predpis.suma
    riadky.push(
      `${d};${suma.toFixed(2).replace('.', ',')};EUR;${i === 2 ? '' : x.predpis.vs};${x.najomnik?.meno.toUpperCase() ?? 'NEZNAMY'};Najom`,
    )
  })
  riadky.push(`${d};-48,00;EUR;;SPRAVCA DOMU;Fond oprav`)
  riadky.push(`${d};120,00;EUR;778899;NOVAK JAN;Zaloha`)
  return riadky.join('\n')
}

function ImportVypisu({ den, hotovo }: { den: string; hotovo: () => void }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [text, setText] = useState('')
  const [vysledok, setVysledok] = useState<VysledokParovania | null>(null)
  const [chyby, setChyby] = useState<string[]>([])
  const plus = db.prenajimatel.plan === 'plus'

  const sparuj = (t: string) => {
    const { riadky, chyby } = nacitajCsv(t)
    setChyby(chyby)
    const otvorene = predpisySoStavom(db, den)
      .filter((x) => x.stav.typ !== 'zaplatene')
      .map((x) => x.predpis)
    setVysledok(riadky.length ? sparujPlatby(riadky, otvorene, db.platby) : null)
  }

  const uloz = () => {
    if (!vysledok) return
    zmen(
      (d) => {
for (const s of vysledok.sparovane) {
          // platba naraz za viac mesiacov sa rozdelí na otvorené predpisy tej istej zmluvy
          const otvorene = d.predpisy.filter((p) => p.zmluvaId === s.predpis.zmluvaId)
          const { casti, zvysok } = rozdelPlatbu(s.riadok.suma, [s.predpis, ...otvorene.filter((p) => p.id !== s.predpis.id)], d.platby)
          for (const c of casti) d.platby.push({ id: noveId('pl-'), ...s.riadok, suma: c.suma, predpisId: c.predpisId, zdroj: 'vypis' })
          if (zvysok > 0) d.platby.push({ id: noveId('pl-'), ...s.riadok, suma: zvysok, sprava: `${s.riadok.sprava} (preplatok)`, zdroj: 'vypis' })
        }
        for (const r of vysledok.nesparovane)
          d.platby.push({ id: noveId('pl-'), ...r, zdroj: 'vypis' })
      },
      {
        aktivita: `Importoval výpis z banky (${vysledok.sparovane.length} spárovaných, ${vysledok.nesparovane.length} nespárovaných)`,
        toast: `Uložené: ${vysledok.sparovane.length} spárovaných platieb.`,
      },
    )
    setVysledok(null)
    setText('')
    if (vysledok.nesparovane.length) hotovo()
  }

  return (
    <div className="space-y-4">
      {!plus && (
        <Upozornenie ton="info">
          Import výpisu patrí do plánu Plus. V deme ho môžete vyskúšať.
        </Upozornenie>
      )}
      <Karta className="space-y-4 p-4">
        <p className="text-base">
          Stiahnite si v internet bankingu výpis vo formáte CSV a nahrajte ho sem. Platby spárujeme
          podľa variabilného symbolu, potom podľa sumy. Výpis sa nikam neposiela.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-line-strong bg-surface px-4 font-semibold hover:bg-surface-2">
            <Upload size={18} aria-hidden /> Nahrať CSV
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                const t = await f.text()
                setText(t)
                sparuj(t)
              }}
            />
          </label>
          <Tlacidlo
            varianta="ghost"
            onClick={() => {
              const t = ukazkovyVypis(db, den)
              setText(t)
              sparuj(t)
            }}
          >
            Vložiť ukážkový výpis
          </Tlacidlo>
        </div>
        <TextovePole
          label="Alebo vložte obsah CSV"
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          napoveda="Prvý riadok: Dátum;Suma;VS;Protistrana;Správa"
          className="font-mono text-sm"
        />
        <Tlacidlo varianta="secondary" onClick={() => sparuj(text)} disabled={!text.trim()}>
          Spárovať
        </Tlacidlo>
        {chyby.length > 0 && (
          <Upozornenie ton="err">
            <ul className="list-disc pl-5">
              {chyby.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Upozornenie>
        )}
      </Karta>

      {vysledok && (
        <Karta className="space-y-4 p-4">
          <h2 className="font-bold">Výsledok párovania</h2>
          <ul className="space-y-2">
            {vysledok.sparovane.map((s, i) => (
              <li
                key={i}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-ok-soft px-3 py-2 text-base"
              >
                <span>
                  {s.riadok.protistrana} · VS {s.riadok.vs || '—'} →{' '}
                  {db.najomnici.find((n) => n.id === s.predpis.najomnikId)?.meno},{' '}
                  {mesiac(s.predpis.mesiac)}
                </span>
                <span className="flex items-center gap-2">
                  <span className="num font-semibold">{eur(s.riadok.suma)}</span>
                  {!s.presne && <Stitok ton="warn">iná suma</Stitok>}
                </span>
              </li>
            ))}
            {vysledok.nesparovane.map((r, i) => (
              <li
                key={`n${i}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-warn-soft px-3 py-2 text-base"
              >
                <span>
                  {r.protistrana} · VS {r.vs || '—'} → nespárované
                </span>
                <span className="num font-semibold">{eur(r.suma)}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">Odchádzajúce platby (záporné sumy) sa ignorujú.</p>
          <Tlacidlo
            onClick={uloz}
            disabled={!vysledok.sparovane.length && !vysledok.nesparovane.length}
          >
            Uložiť platby
          </Tlacidlo>
        </Karta>
      )}
    </div>
  )
}

function Nesparovane() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const den = useMemo(() => dnes(), [])
  const platby = db.platby.filter((p) => !p.predpisId)
  const otvorene = predpisySoStavom(db, den).filter(
    (x) => x.stav.typ !== 'zaplatene' && x.predpis.najomnikId,
  )
  const [vyber, setVyber] = useState<Record<string, string>>({})

  if (platby.length === 0)
    return (
      <Prazdne
        nadpis="Všetko je spárované"
        text="Platby, ktoré sa nepodarí priradiť automaticky, sa zobrazia tu."
      />
    )
  return (
    <ul className="space-y-3">
      {platby.map((p) => (
        <li key={p.id}>
          <Karta className="space-y-3 p-4">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-bold">{p.protistrana || 'Neznámy platiteľ'}</p>
                <p className="text-sm text-muted">
                  {datum(p.datum)} · VS {p.vs || '—'} · {p.sprava}
                </p>
              </div>
              <p className="num font-bold">{eur(p.suma)}</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Vyber
                  label="Priradiť k predpisu"
                  value={vyber[p.id] ?? ''}
                  onChange={(e) => setVyber({ ...vyber, [p.id]: e.target.value })}
                >
                  <option value="">Vyberte…</option>
                  {otvorene.map((x) => (
                    <option key={x.predpis.id} value={x.predpis.id}>
                      {x.najomnik?.meno} – {mesiac(x.predpis.mesiac)} (
                      {eur(x.predpis.suma - x.stav.zaplatene)})
                    </option>
                  ))}
                </Vyber>
              </div>
              <Tlacidlo varianta="secondary" disabled={!vyber[p.id]}
                onClick={() =>
                  zmen(
                    (d) => {
                      d.platby.find((x) => x.id === p.id)!.predpisId = vyber[p.id]
                    },
                    {
                      aktivita: `Ručne priradil platbu ${eur(p.suma)}`,
                      toast: 'Platba je priradená.',
                    },
                  )
                }
              >
                Priradiť
              </Tlacidlo>
              <Tlacidlo
                varianta="ghost"
                onClick={() =>
                  zmen(
                    (d) => {
                      d.platby = d.platby.filter((x) => x.id !== p.id)
                    },
                    { toast: 'Platba je odstránená zo zoznamu.' },
                  )
                }
              >
                Nesúvisí s nájmom
              </Tlacidlo>
            </div>
          </Karta>
        </li>
      ))}
    </ul>
  )
}

function HistoriaPripomienok() {
  const db = useDb((s) => s.db)
  const n = db.nastavenia
  const zoznam = [...db.pripomienky].sort((a, b) => b.cas.localeCompare(a.cas))
  return (
    <div className="space-y-4">
      <Upozornenie ton="info">
        Automatické pripomienky:{' '}
        {n.pripomienkaPredSplatnostou
          ? `${dni(n.dniPred)} pred splatnosťou`
          : 'pred splatnosťou vypnuté'}
        , {n.pripomienkaPoSplatnosti ? `${dni(n.dniPo)} po splatnosti` : 'po splatnosti vypnuté'}.{' '}
        <Link to="/app/nastavenia?s=upozornenia" className="font-semibold underline">
          Zmeniť
        </Link>
      </Upozornenie>
      {zoznam.length === 0 ? (
        <Prazdne nadpis="Zatiaľ žiadne pripomienky" />
      ) : (
        <ul className="space-y-3">
          {zoznam.map((p) => {
            const pr = db.predpisy.find((x) => x.id === p.predpisId)
            const najomnik = db.najomnici.find((x) => x.id === pr?.najomnikId)
            return (
              <li key={p.id}>
                <Karta className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">
                      {najomnik?.meno} · {pr ? mesiac(pr.mesiac) : ''}
                    </p>
                    <span className="flex gap-1.5">
                      <Stitok>{p.kanal === 'email' ? 'E-mail' : 'SMS'}</Stitok>
                      {p.automaticka && <Stitok ton="accent">automaticky</Stitok>}
                      <Stitok ton="ok">odoslané</Stitok>
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{datumCas(p.cas)}</p>
                  <details className="mt-2">
                    <summary className="min-h-11 cursor-pointer py-2 text-base font-semibold text-accent-ink">
                      Zobraziť text
                    </summary>
                    <p className="text-base whitespace-pre-line">{p.text}</p>
                  </details>
                </Karta>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

