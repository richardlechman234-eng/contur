import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Wrench,
  ClipboardCheck,
  Megaphone,
  Users,
  FileText,
  QrCode,
  Gauge,
  ChartColumn,
  ShieldCheck,
  Lock,
  Server,
  ArrowRight,
} from 'lucide-react'
import { VerejneRozlozenie } from '../../components/layout/VerejneRozlozenie'
import { Vrstevnice } from '../../components/Vrstevnice'
import { triedyTlacidla } from '../../components/ui/Button'
import { PLANY, JEDNORAZOVE_SLUZBY } from '../../config/ceny'
import { eur } from '../../domain/format'

const KROKY = [
  {
    ikona: Megaphone,
    nadpis: 'Inzerát',
    text: 'Napíšete ho raz, skopírujete na Nehnuteľnosti.sk, Bazoš alebo Facebook.',
  },
  {
    ikona: Users,
    nadpis: 'Záujemcovia a prihlášky',
    text: 'Termíny obhliadok, prihláška cez odkaz, porovnanie uchádzačov vedľa seba.',
  },
  {
    ikona: FileText,
    nadpis: 'Zmluva a odovzdanie',
    text: 'Sprievodca zmluvou podľa slovenských pravidiel a preberací protokol.',
  },
  {
    ikona: QrCode,
    nadpis: 'Platby a vyúčtovanie',
    text: 'Predpis s QR kódom, párovanie platieb, upomienky a ročné vyúčtovanie.',
  },
]

const FUNKCIE = [
  {
    ikona: AlertCircle,
    nadpis: 'Ranný prehľad',
    text: 'Čo treba dnes vybaviť, zoradené podľa naliehavosti. Každá vec jedným tlačidlom.',
  },
  {
    ikona: QrCode,
    nadpis: 'QR platby PAY by square',
    text: 'Nájomník naskenuje kód v banke a platba je vyplnená. Peniaze idú priamo na váš účet.',
  },
  {
    ikona: ClipboardCheck,
    nadpis: 'Preverenie nájomníka',
    text: 'Pomer nájmu k príjmu, referencie, kontrola v registroch. Bez rodných čísel.',
  },
  {
    ikona: FileText,
    nadpis: 'Slovenské dokumenty',
    text: 'Nájomná zmluva, protokol, dodatok, výpoveď, vrátenie zábezpeky.',
  },
  {
    ikona: Wrench,
    nadpis: 'Údržba',
    text: 'Nájomník nahlási poruchu s fotkou, vy ju priradíte remeselníkovi. Cena ide do výdavkov.',
  },
  {
    ikona: Gauge,
    nadpis: 'Vyúčtovanie záloh',
    text: 'Zálohy, skutočné náklady, merače. Preplatok alebo nedoplatok a návrh nových záloh.',
  },
  {
    ikona: ChartColumn,
    nadpis: 'Podklad pre dane',
    text: 'Príjmy a výdavky z prenájmu za rok, export pre účtovníka.',
  },
  {
    ikona: Users,
    nadpis: 'Portál pre nájomníka',
    text: 'Platba s QR kódom, zmluva, poruchy, merače a správy. Nájomník za Contur neplatí.',
  },
]

const OTAZKY = [
  [
    'Drží Contur moje peniaze?',
    'Nie. Nájomník platí priamo na váš účet. Contur len vytvorí QR kód a platbu spáruje podľa variabilného symbolu.',
  ],
  [
    'Pripája sa Contur k mojej banke?',
    'Nie. Výpis z banky si stiahnete ako súbor CSV a nahráte ho. Platby sa spárujú automaticky.',
  ],
  [
    'Sú zmluvy právne v poriadku?',
    'Sú to vzory podľa slovenských pravidiel. Pred použitím ich dajte skontrolovať advokátovi, alebo si objednajte kontrolu ako doplnkovú službu.',
  ],
  [
    'Nahrádza Contur realitné portály?',
    'Nie. Inzerát ďalej dávate na portály, ktoré poznáte. Contur prevezme všetko, čo príde potom.',
  ],
  ['Platí niečo nájomník?', 'Nie. Nájomník používa svoj portál zadarmo.'],
  [
    'Čo sa stane s údajmi neúspešných uchádzačov?',
    'Automaticky sa vymažú najneskôr po 6 mesiacoch.',
  ],
]

export default function Uvod() {
  return (
    <VerejneRozlozenie
      navigacia={
        <nav aria-label="Úvod">
          <ul className="flex items-center gap-1 text-[15px] font-medium">
            <li className="hidden sm:block">
              <a
                href="#/"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById('cennik')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="inline-flex min-h-11 items-center rounded-lg px-3 hover:bg-surface-2"
              >
                Cenník
              </a>
            </li>
            <li>
              <Link to="/app" className={triedyTlacidla('secondary', 'sm')}>
                Demo
              </Link>
            </li>
          </ul>
        </nav>
      }
    >
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <Vrstevnice className="pointer-events-none absolute top-1/2 left-1/2 w-[1200px] max-w-none -translate-x-1/4 -translate-y-1/2 opacity-80" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="mb-3 font-semibold text-accent-ink">Pre prenajímateľov 1 až 20 bytov</p>
            <h1 className="text-[40px] leading-[1.05] font-extrabold sm:text-6xl">
              Prenájom bytu bez Excelu a bez realitky
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Inzerát, výber nájomníka, zmluva, QR platby, vyúčtovanie a podklady pre dane. Podľa
              slovenských pravidiel, v jednej aplikácii.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/app" className={triedyTlacidla('primary', 'lg')}>
                Vstúpiť do dema ako prenajímateľ
              </Link>
              <Link to="/najomnik" className={triedyTlacidla('secondary', 'lg')}>
                Vstúpiť do dema ako nájomník
              </Link>
            </div>
            <p className="mt-3 text-sm text-muted">Bez registrácie. Údaje v deme sú vymyslené.</p>
          </div>
          <div aria-hidden="true" className="mx-auto w-full max-w-md">
            <div className="rounded-[20px] border border-line bg-bg p-4 shadow-[0_24px_60px_-30px_rgba(27,31,34,0.35)]">
              <p className="px-1 text-sm text-muted">Dnes</p>
              <p className="px-1 font-display text-xl font-extrabold">Čo treba dnes vybaviť</p>
              <div className="mt-3 space-y-2.5">
                {[
                  {
                    i: AlertCircle,
                    c: 'bg-err-soft text-err-ink',
                    t: 'Pán Kováč mešká s nájmom 6 dní.',
                    b: 'Poslať pripomienku',
                    p: true,
                  },
                  {
                    i: Wrench,
                    c: 'bg-warn-soft text-warn-ink',
                    t: 'Nová porucha: kvapká batéria v kúpeľni.',
                    b: 'Priradiť remeselníkovi',
                  },
                  {
                    i: ClipboardCheck,
                    c: 'bg-accent-soft text-accent-ink',
                    t: 'Nová prihláška: Martina Š.',
                    b: 'Posúdiť',
                  },
                ].map((x) => (
                  <div key={x.t} className="rounded-card border border-line bg-surface p-3">
                    <div className="flex gap-2.5">
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-full ${x.c}`}
                      >
                        <x.i size={16} />
                      </span>
                      <p className="text-[15px] font-semibold">{x.t}</p>
                    </div>
                    <span
                      className={`mt-2.5 flex min-h-9 items-center justify-center rounded-[10px] text-sm font-semibold ${x.p ? 'bg-accent text-white' : 'border border-line-strong'}`}
                    >
                      {x.b}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20" aria-labelledby="ako">
        <h2 id="ako" className="text-3xl font-extrabold sm:text-4xl">
          Ako to funguje
        </h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {KROKY.map((k, i) => (
            <li key={k.nadpis} className="relative border-t-2 border-ink pt-4">
              <span className="num text-sm font-bold text-accent-ink">0{i + 1}</span>
              <h3 className="mt-1 text-lg font-bold">{k.nadpis}</h3>
              <p className="mt-1 text-muted">{k.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-surface" aria-labelledby="funkcie">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 id="funkcie" className="max-w-2xl text-3xl font-extrabold sm:text-4xl">
            Všetko, čo dnes robíte v Exceli, e-mailoch a v banke
          </h2>
          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {FUNKCIE.map((f) => (
              <li key={f.nadpis}>
                <f.ikona size={24} className="text-accent-ink" aria-hidden />
                <h3 className="mt-3 font-bold">{f.nadpis}</h3>
                <p className="mt-1 text-[15px] text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="cennik"
        className="mx-auto max-w-6xl scroll-mt-4 px-4 py-14 sm:px-6 sm:py-20"
        aria-labelledby="cennik-h"
      >
        <h2 id="cennik-h" className="text-3xl font-extrabold sm:text-4xl">
          Cenník
        </h2>
        <p className="mt-2 text-muted">
          Za správu jedného bytu realitka berie zvyčajne 10 až 15 % z nájmu. Plán {PLANY[1].nazov} stojí{' '}
          {eur(PLANY[1].mesacne)} mesačne za až {PLANY[1].maxBytov} bytov.
        </p>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {PLANY.map((p) => (
            <li
              key={p.id}
              className={`flex flex-col rounded-card border bg-surface p-5 ${p.id === 'start' ? 'border-ink' : 'border-line'}`}
            >
              <h3 className="text-xl font-bold">{p.nazov}</h3>
              <p className="mt-1 text-[15px] text-muted">{p.popis}</p>
              <p className="num mt-4 text-4xl font-extrabold">
                {p.mesacne ? eur(p.mesacne) : '0 €'}
                <span className="text-base font-medium text-muted"> / mesiac</span>
              </p>
              <p className="text-sm text-muted">
                {p.rocne ? `alebo ${eur(p.rocne, 0)} ročne` : 'navždy'}
              </p>
              <ul className="mt-4 flex-1 space-y-1.5 text-[15px]">
                {p.funkcie.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="text-ok-ink" aria-hidden>
                      ✓
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                to="/app"
                className={triedyTlacidla(p.id === 'start' ? 'primary' : 'secondary', 'md', 'mt-5')}
              >
                Vyskúšať demo
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 rounded-card border border-line bg-surface p-5">
          <h3 className="font-bold">Jednorazovo, keď to potrebujete</h3>
          <ul className="mt-2 space-y-1 text-[15px]">
            {JEDNORAZOVE_SLUZBY.map((s) => (
              <li key={s.id} className="flex justify-between gap-4">
                <span>{s.nazov}</span>
                <span className="num font-semibold">{eur(s.cena, 0)}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 text-sm text-muted">
          Ceny sú orientačné. Nájomník za Contur nikdy neplatí.
        </p>
      </section>

      <section className="bg-ink text-surface" aria-labelledby="sukromie-h">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="sukromie-h" className="text-3xl font-extrabold text-surface sm:text-4xl">
            Súkromie a bezpečnosť
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2">
            {[
              {
                i: ShieldCheck,
                n: 'Žiadne sledovanie',
                t: 'Bez reklamných a analytických sledovačov. Bez cookie lišty, lebo nie je čo odsúhlasiť.',
              },
              {
                i: Server,
                n: 'Údaje v EÚ',
                t: 'Ostrá verzia bude bežať na serveroch v Európskej únii, šifrovaná pri prenose aj uložení.',
              },
              {
                i: Lock,
                n: 'Minimum údajov',
                t: 'Nepýtame rodné čísla ani kópie občianskych preukazov. Neúspešní uchádzači sa mažú po 6 mesiacoch.',
              },
              {
                i: QrCode,
                n: 'Peniaze nedržíme',
                t: 'Nájomník platí priamo na váš účet. Contur k vašim peniazom nemá prístup.',
              },
            ].map((x) => (
              <li key={x.n}>
                <x.i size={24} aria-hidden className="text-[#F08A5D] dark:text-accent" />
                <h3 className="mt-2 font-bold text-surface">{x.n}</h3>
                <p className="mt-1 text-[15px] opacity-85">{x.t}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20" aria-labelledby="faq">
        <h2 id="faq" className="text-3xl font-extrabold sm:text-4xl">
          Časté otázky
        </h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {OTAZKY.map(([o, a]) => (
            <details key={o} className="group">
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3 text-lg font-semibold">
                {o}
                <span
                  className="text-2xl text-muted transition-transform group-open:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </summary>
              <p className="pb-4 text-muted">{a}</p>
            </details>
          ))}
        </div>
        <div className="mt-12 rounded-card border border-line bg-surface p-6 text-center">
          <h2 className="text-2xl font-extrabold">Pozrite sa, ako to vyzerá</h2>
          <p className="mt-1 text-muted">Demo má tri vymyslené byty a všetko, čo k nim patrí.</p>
          <Link to="/app" className={triedyTlacidla('primary', 'lg', 'mt-5')}>
            Vstúpiť do dema <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      </section>
    </VerejneRozlozenie>
  )
}
