import { useMemo, useState, type ComponentType } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CalendarClock,
  ClipboardCheck,
  Gauge,
  Receipt,
  Wrench,
  CircleCheck,
  ChevronRight,
  Wallet,
} from 'lucide-react'
import { useDb } from '../../store/databaza'
import { mesacnySuhrn, ulohyNaDnes, type Uloha, type TypUlohy } from '../../data/selektory'
import { textPripomienky, sablona } from '../../data/texty'
import { dnes, teraz, pridajMesiace } from '../../domain/datumy'
import { eur, datum, mesiac } from '../../domain/format'
import { noveId } from '../../domain/id'
import { vyplnSablonu } from '../../sablony/spravy'
import { Karta } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Prazdne } from '../../components/ui/Stavy'
import { TextovePole, Vyber, Pole } from '../../components/ui/Pole'
import { Zalozky } from '../../components/ui/Zalozky'
import { Vrstevnice } from '../../components/Vrstevnice'
import { zmensiObrazok } from '../../utils/obrazok'

const IKONY: Record<
  TypUlohy,
  ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>
> = {
  'meska-najom': AlertCircle,
  'nova-porucha': Wrench,
  'konci-zmluva': CalendarClock,
  'nova-prihlaska': ClipboardCheck,
  odpocet: Gauge,
  'chyba-doklad': Receipt,
  'oznamena-platba': Wallet,
}
const FARBY: Record<TypUlohy, string> = {
  'meska-najom': 'bg-err-soft text-err-ink',
  'nova-porucha': 'bg-warn-soft text-warn-ink',
  'konci-zmluva': 'bg-warn-soft text-warn-ink',
  'nova-prihlaska': 'bg-accent-soft text-accent-ink',
  odpocet: 'bg-surface-2 text-ink',
  'chyba-doklad': 'bg-surface-2 text-ink',
  'oznamena-platba': 'bg-ok-soft text-ok-ink',
}

type Akcia = {
  uloha: Uloha
  druh: 'pripomienka' | 'porucha' | 'predlzit' | 'ukoncit' | 'odpocet' | 'doklad'
}

export default function Domov() {
  const db = useDb((s) => s.db)
  const den = useMemo(() => dnes(), [])
  const ulohy = useMemo(() => ulohyNaDnes(db, den), [db, den])
  const suhrn = useMemo(() => mesacnySuhrn(db, den), [db, den])
  const [akcia, setAkcia] = useState<Akcia | null>(null)
  const navigate = useNavigate()

  return (
    <div className="space-y-8">
      <header className="relative -mx-4 -mt-5 overflow-hidden border-b border-line bg-surface px-4 pt-6 pb-6 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-0 lg:rounded-card lg:border lg:px-10 lg:pt-10">
        <Vrstevnice className="pointer-events-none absolute -top-16 -right-40 w-[640px] opacity-60" />
        <div className="relative">
          <p className="text-muted">{datum(den)}</p>
          <h1 className="mt-1 text-[28px] leading-tight font-extrabold sm:text-4xl">
            Čo treba dnes vybaviť
          </h1>
          <p className="mt-3 text-lg font-semibold">
            Tento mesiac čakáte <span className="num">{eur(suhrn.predpisane)}</span>, zatiaľ prišlo{" "}
            <span className="num">{eur(suhrn.prijate)}</span>.
          </p>
          <p className="mt-1 text-muted">
            {ulohy.length === 0
              ? 'Všetko je vybavené.'
              : `Máte ${ulohy.length} ${ulohy.length === 1 ? 'vec' : ulohy.length < 5 ? 'veci' : 'vecí'} na vybavenie. Najnaliehavejšie sú hore.`}
          </p>
        </div>
      </header>

      <section aria-labelledby="ulohy-nadpis" className="space-y-3">
        <h2 id="ulohy-nadpis" className="sr-only">
          Úlohy
        </h2>
        {ulohy.length === 0 && (
          <Prazdne
            nadpis="Dnes nie je čo riešiť"
            text="Nájmy sú zaplatené, poruchy vyriešené. Pekný deň."
          />
        )}
        <ul className="space-y-3">
          {ulohy.map((u, i) => {
            const Ikona = IKONY[u.typ]
            const v = i === 0 ? 'primary' : 'secondary'
            return (
              <li key={u.id}>
                <Karta className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 gap-3">
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-full ${FARBY[u.typ]}`}
                    >
                      <Ikona size={20} aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold">{u.nadpis}</p>
                      <p className="mt-0.5 text-base text-muted">{u.popis}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2 sm:justify-end">
                    {u.typ === 'meska-najom' && (
                      <Tlacidlo
                        varianta={v}
                        plnaSirka
                        className="sm:w-auto"
                        onClick={() => setAkcia({ uloha: u, druh: 'pripomienka' })}
                      >
                        Poslať pripomienku
                      </Tlacidlo>
                    )}
                    {u.typ === 'nova-porucha' && (
                      <Tlacidlo
                        varianta={v}
                        plnaSirka
                        className="sm:w-auto"
                        onClick={() => setAkcia({ uloha: u, druh: 'porucha' })}
                      >
                        Priradiť remeselníkovi
                      </Tlacidlo>
                    )}
                    {u.typ === 'konci-zmluva' && (
                      <>
                        <Tlacidlo
                          varianta={v}
                          className="flex-1 sm:flex-none"
                          onClick={() => setAkcia({ uloha: u, druh: 'predlzit' })}
                        >
                          Predĺžiť
                        </Tlacidlo>
                        <Tlacidlo
                          varianta="secondary"
                          className="flex-1 sm:flex-none"
                          onClick={() => setAkcia({ uloha: u, druh: 'ukoncit' })}
                        >
                          Ukončiť
                        </Tlacidlo>
                      </>
                    )}
                    {u.typ === 'nova-prihlaska' && (
                      <Tlacidlo
                        varianta={v}
                        plnaSirka
                        className="sm:w-auto"
                        onClick={() => navigate(`/app/prihlasky?u=${u.refId}`)}
                      >
                        Posúdiť
                      </Tlacidlo>
                    )}
                    {u.typ === 'odpocet' && (
                      <Tlacidlo
                        varianta={v}
                        plnaSirka
                        className="sm:w-auto"
                        onClick={() => setAkcia({ uloha: u, druh: 'odpocet' })}
                      >
                        Požiadať o odpočet
                      </Tlacidlo>
                    )}
                    {u.typ === 'oznamena-platba' && (
                      <Tlacidlo varianta={v} plnaSirka className="sm:w-auto" onClick={() => navigate(`/app/platby?m=${db.predpisy.find((p) => p.id === u.refId)?.mesiac ?? ''}&p=${u.refId}`)}>
                        Potvrdiť platbu
                      </Tlacidlo>
                    )}
                    {u.typ === 'chyba-doklad' && (
                      <Tlacidlo
                        varianta="secondary"
                        plnaSirka
                        className="sm:w-auto"
                        onClick={() => setAkcia({ uloha: u, druh: 'doklad' })}
                      >
                        Pridať doklad
                      </Tlacidlo>
                    )}
                  </div>
                </Karta>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="suhrn-nadpis" className="space-y-3">
        <div className="flex items-end justify-between">
          <h2 id="suhrn-nadpis" className="text-lg font-bold">
            Súhrn: {mesiac(suhrn.mesiac)}
          </h2>
          <Link
            to="/app/platby"
            className="inline-flex min-h-11 items-center gap-1 text-base font-semibold text-accent-ink"
          >
            Platby <ChevronRight size={18} aria-hidden />
          </Link>
        </div>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Cislo nazov="Predpísané" hodnota={eur(suhrn.predpisane)} />
          <Cislo nazov="Prijaté" hodnota={eur(suhrn.prijate)} ton="ok" />
          <Cislo
            nazov="Ešte nezaplatené"
            hodnota={eur(suhrn.chyba)}
            popis={suhrn.dlh > 0 ? `Po splatnosti spolu (aj staršie): ${eur(suhrn.dlh)}` : undefined}
            ton={suhrn.dlh > 0 ? 'err' : undefined}
          />
          <Cislo nazov="Voľné byty" hodnota={String(suhrn.volne)} popis={`z ${db.byty.length}`} />
        </dl>
      </section>

      {akcia && <DialogAkcie akcia={akcia} zavri={() => setAkcia(null)} den={den} />}
    </div>
  )
}

function Cislo({
  nazov,
  hodnota,
  popis,
  ton,
}: {
  nazov: string
  hodnota: string
  popis?: string
  ton?: 'ok' | 'err'
}) {
  return (
    <Karta className="p-4">
      <dt className="text-sm text-muted">{nazov}</dt>
      <dd
        className={`num mt-1 text-xl font-bold sm:text-2xl ${ton === 'ok' ? 'text-ok-ink' : ton === 'err' ? 'text-err-ink' : ''}`}
      >
        {hodnota}
      </dd>
      {popis && <dd className="mt-0.5 text-sm text-muted">{popis}</dd>}
    </Karta>
  )
}

function DialogAkcie({ akcia, zavri, den }: { akcia: Akcia; zavri: () => void; den: string }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const { uloha, druh } = akcia
  const [kanal, setKanal] = useState<'email' | 'sms'>('email')
  const [text, setText] = useState(() =>
    druh === 'pripomienka' ? textPripomienky(db, uloha.refId, 'email', den) : '',
  )
  const [remeselnik, setRemeselnik] = useState(db.remeselnici[0]?.id ?? '')
  const zmluva = db.zmluvy.find((z) => z.id === uloha.refId)
  const [novyKoniec, setNovyKoniec] = useState(zmluva?.do ? pridajMesiace(zmluva.do, 12) : '')
  const [chyba, setChyba] = useState('')
  const porucha = db.poruchy.find((p) => p.id === uloha.refId)
  const vydavok = db.vydavky.find((v) => v.id === uloha.refId)
  const textOdpoctu = vyplnSablonu(sablona(db, 'ziadost-odpocet'), {
    oslovenie: '',
    datum: datum(`${den.slice(0, 4)}-12-31`),
    prenajimatel: db.prenajimatel.meno,
  }).replace(', ,', ',')

  const zmenKanal = (k: 'email' | 'sms') => {
    setKanal(k)
    setText(textPripomienky(db, uloha.refId, k, den))
  }

  if (druh === 'pripomienka')
    return (
      <Dialog
        otvoreny
        zatvor={zavri}
        nadpis="Pripomienka nájmu"
        paticka={
          <>
            <Tlacidlo varianta="secondary" onClick={zavri}>
              Zrušiť
            </Tlacidlo>
            <Tlacidlo
              onClick={() => {
                zmen(
                  (d) => {
                    d.pripomienky.push({
                      id: noveId('pp-'),
                      predpisId: uloha.refId,
                      kanal,
                      text,
                      cas: teraz(),
                      automaticka: false,
                    })
                  },
                  {
                    aktivita: `Poslal pripomienku nájmu (${kanal === 'email' ? 'e-mail' : 'SMS'})`,
                    toast: 'Pripomienka odoslaná (v deme len zaznamenaná).',
                  },
                )
                zavri()
              }}
            >
              Odoslať
            </Tlacidlo>
          </>
        }
      >
        <div className="space-y-4">
          <Zalozky
            label="Spôsob odoslania"
            hodnota={kanal}
            zmen={zmenKanal}
            moznosti={[
              { id: 'email', nazov: 'E-mail' },
              { id: 'sms', nazov: 'SMS' },
            ]}
          />
          <TextovePole
            label="Text správy"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={kanal === 'email' ? 10 : 4}
            napoveda={
              kanal === 'sms'
                ? `${text.length} znakov`
                : 'Text môžete upraviť. Šablónu zmeníte v Nastaveniach.'
            }
          />
          <p className="text-sm text-muted">Demo: správa sa neodošle, len sa zapíše do histórie.</p>
        </div>
      </Dialog>
    )

  if (druh === 'porucha' && porucha) {
    const r = db.remeselnici.find((x) => x.id === remeselnik)
    return (
      <Dialog
        otvoreny
        zatvor={zavri}
        nadpis="Priradiť remeselníkovi"
        paticka={
          <>
            <Tlacidlo varianta="secondary" onClick={zavri}>
              Zrušiť
            </Tlacidlo>
            <Tlacidlo
              disabled={!r}
              onClick={() => {
                zmen(
                  (d) => {
                    const p = d.poruchy.find((x) => x.id === porucha.id)!
                    p.remeselnikId = remeselnik
                    p.stav = 'riesi-sa'
                  },
                  {
                    aktivita: `Priradil poruchu „${porucha.kategoria}“ remeselníkovi ${r?.meno}`,
                    toast: `Porucha je priradená: ${r?.meno}.`,
                  },
                )
                zavri()
              }}
            >
              Priradiť
            </Tlacidlo>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-base">{porucha.popis}</p>
          <p className="text-sm text-muted">Nájomník je doma: {porucha.kedyDoma}</p>
          <Vyber
            label="Remeselník"
            value={remeselnik}
            onChange={(e) => setRemeselnik(e.target.value)}
          >
            {db.remeselnici.map((x) => (
              <option key={x.id} value={x.id}>
                {x.meno} – {x.odbor}
              </option>
            ))}
          </Vyber>
          {r && (
            <p className="rounded-[12px] bg-surface-2 p-3 text-base">
              Zavolajte:{' '}
              <a
                className="font-semibold text-accent-ink underline"
                href={`tel:${r.telefon.replace(/\s/g, '')}`}
              >
                {r.telefon}
              </a>
              . Stav poruchy sa zmení na „Rieši sa“ a nájomník to uvidí.
            </p>
          )}
        </div>
      </Dialog>
    )
  }

  if ((druh === 'predlzit' || druh === 'ukoncit') && zmluva) {
    const predlz = druh === 'predlzit'
    return (
      <Dialog
        otvoreny
        zatvor={zavri}
        nadpis={predlz ? 'Predĺžiť nájom' : 'Ukončiť nájom'}
        paticka={
          <>
            <Tlacidlo varianta="secondary" onClick={zavri}>
              Zrušiť
            </Tlacidlo>
            <Tlacidlo
              varianta={predlz ? 'primary' : 'danger'}
              disabled={predlz && !novyKoniec}
              onClick={() => {
                if (predlz && novyKoniec <= (zmluva.do ?? ''))
                  return setChyba('Nový koniec musí byť po pôvodnom.')
                zmen(
                  (d) => {
                    const z = d.zmluvy.find((x) => x.id === zmluva.id)!
                    if (predlz) {
                      const dokId = noveId('d-')
                      d.dokumenty.push({
                        id: dokId,
                        typ: 'dodatok',
                        nazov: `Dodatok – predĺženie nájmu do ${datum(novyKoniec)}`,
                        bytId: z.bytId,
                        zmluvaId: z.id,
                        vytvorene: teraz(),
                        data: { zmena: 'predlzenie', povodnyKoniec: z.do ?? '', novyKoniec },
                        podpisy: [],
                      })
                      z.do = novyKoniec
                      const n = d.najomnici.find((x) => x.id === z.najomnikId)
                      if (n) n.do = novyKoniec
                    } else {
                      d.skryteUlohy.push(uloha.id)
                      d.spravy.push({
                        id: noveId('s-'),
                        bytId: z.bytId,
                        vlakno: z.najomnikId ?? '',
                        od: 'prenajimatel',
                        text: `Dobrý deň, oznamujem, že nájomnú zmluvu nebudem predlžovať. Nájom skončí ${datum(z.do)}. Dohodnime si, prosím, termín odovzdania bytu.`,
                        cas: teraz(),
                      })
                    }
                  },
                  {
                    aktivita: predlz
                      ? `Predĺžil zmluvu s nájomníkom ${zmluva.najomnikMeno} do ${datum(novyKoniec)}`
                      : `Oznámil nájomníkovi ${zmluva.najomnikMeno} ukončenie nájmu`,
                    toast: predlz
                      ? 'Zmluva je predĺžená. Dodatok nájdete v Zmluvách.'
                      : 'Nájomníkovi odišla správa o ukončení.',
                  },
                )
                zavri()
              }}
            >
              {predlz ? 'Predĺžiť a vytvoriť dodatok' : 'Poslať oznámenie'}
            </Tlacidlo>
          </>
        }
      >
        {predlz ? (
          <div className="space-y-4">
            <p>
              Zmluva s nájomníkom {zmluva.najomnikMeno} končí {datum(zmluva.do)}. Vytvoríme dodatok
              o predĺžení, ktorý obaja podpíšete.
            </p>
            <Pole
              label="Nový koniec nájmu"
              type="date"
              value={novyKoniec}
              onChange={(e) => {
                setNovyKoniec(e.target.value)
                setChyba('')
              }}
              chyba={chyba}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <p>Nájomníkovi odošleme správu:</p>
            <p className="rounded-[12px] bg-surface-2 p-3 text-base">
              Dobrý deň, oznamujem, že nájomnú zmluvu nebudem predlžovať. Nájom skončí{' '}
              {datum(zmluva.do)}. Dohodnime si, prosím, termín odovzdania bytu.
            </p>
            <p className="text-sm text-muted">
              Po skončení nájmu pripravte preberací protokol a vrátenie zábezpeky v Zmluvách.
            </p>
          </div>
        )}
      </Dialog>
    )
  }

  if (druh === 'odpocet') {
    const aktivni = db.najomnici.filter((n) => n.aktivny)
    return (
      <Dialog
        otvoreny
        zatvor={zavri}
        nadpis="Požiadať o odpočet meračov"
        paticka={
          <>
            <Tlacidlo varianta="secondary" onClick={zavri}>
              Zrušiť
            </Tlacidlo>
            <Tlacidlo
              onClick={() => {
                zmen(
                  (d) => {
                    for (const n of aktivni)
                      d.spravy.push({
                        id: noveId('s-'),
                        bytId: n.bytId,
                        vlakno: n.id,
                        od: 'prenajimatel',
                        text: textOdpoctu,
                        cas: teraz(),
                      })
                  },
                  {
                    aktivita: `Požiadal ${aktivni.length} nájomníkov o odpočet meračov`,
                    toast: 'Žiadosť o odpočet odišla nájomníkom.',
                  },
                )
                zavri()
              }}
            >
              Odoslať {aktivni.length} nájomníkom
            </Tlacidlo>
          </>
        }
      >
        <p className="mb-2">Správu dostanú: {aktivni.map((n) => n.meno).join(', ')}.</p>
        <p className="rounded-[12px] bg-surface-2 p-3 text-base whitespace-pre-line">
          {textOdpoctu}
        </p>
      </Dialog>
    )
  }

  if (druh === 'doklad' && vydavok)
    return (
      <Dialog
        otvoreny
        zatvor={zavri}
        nadpis="Doklad k výdavku"
        paticka={
          <>
            <Tlacidlo
              varianta="ghost"
              onClick={() => {
                zmen(
                  (d) => {
                    d.vydavky.find((v) => v.id === vydavok.id)!.bezDokladuOk = true
                  },
                  { toast: 'Výdavok je označený ako bez dokladu.' },
                )
                zavri()
              }}
            >
              Doklad nemám
            </Tlacidlo>
            <Tlacidlo varianta="secondary" onClick={zavri}>
              Zrušiť
            </Tlacidlo>
          </>
        }
      >
        <p className="mb-4">
          {vydavok.popis}, <span className="num">{eur(vydavok.suma)}</span>, {datum(vydavok.datum)}
        </p>
        <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-card border-2 border-dashed border-line-strong p-4 text-center hover:bg-surface-2">
          <span className="font-semibold">Odfotiť alebo vybrať doklad</span>
          <span className="text-sm text-muted">
            Fotka sa zmenší a uloží len vo vašom prehliadači.
          </span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              try {
                const data = await zmensiObrazok(f)
                zmen(
                  (d) => {
                    d.vydavky.find((v) => v.id === vydavok.id)!.doklad = data
                  },
                  {
                    aktivita: `Pridal doklad k výdavku „${vydavok.popis}“`,
                    toast: 'Doklad je uložený.',
                  },
                )
                zavri()
              } catch (err) {
                setChyba((err as Error).message)
              }
            }}
          />
        </label>
        {chyba && (
          <p role="alert" className="mt-2 text-sm text-err-ink">
            {chyba}
          </p>
        )}
      </Dialog>
    )

  return (
    <Dialog otvoreny zatvor={zavri} nadpis="Úloha">
      <p className="flex items-center gap-2">
        <CircleCheck size={18} aria-hidden /> Táto úloha už je vybavená.
      </p>
    </Dialog>
  )
}
