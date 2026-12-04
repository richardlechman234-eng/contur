import type { ComponentType, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Wrench,
  Megaphone,
  FileSignature,
  QrCode,
  Camera,
  FileText,
  ShieldCheck,
  Server,
  Lock,
  Wallet,
  Check,
} from 'lucide-react'
import { VerejneRozlozenie, usePrechodNaSekciu } from '../../components/layout/VerejneRozlozenie'
import { Vrstevnice } from '../../components/Vrstevnice'
import { triedyTlacidla } from '../../components/ui/Button'
import { PLANY, JEDNORAZOVE_SLUZBY } from '../../config/ceny'
import { eur } from '../../domain/format'

type Ikona = ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>

/* ---------- Ilustrácie (čisté CSS/SVG, žiadne fotky) ---------- */

function IlustraciaUlohy() {
  return (
    <div
      aria-hidden="true"
      className="rounded-card border border-line bg-surface p-3 text-left shadow-[0_16px_40px_-28px_rgba(27,31,34,0.5)]"
    >
      <p className="font-display text-base font-extrabold">Čo treba dnes vybaviť</p>
      {[
        {
          i: AlertCircle,
          c: 'bg-err-soft text-err-ink',
          t: 'Pán Kováč mešká 6 dní',
          b: 'Pripomenúť',
          p: true,
        },
        {
          i: Wrench,
          c: 'bg-warn-soft text-warn-ink',
          t: 'Kvapká batéria v kúpeľni',
          b: 'Priradiť',
        },
      ].map((x) => (
        <div
          key={x.t}
          className="mt-2 flex items-center gap-2 rounded-[10px] border border-line p-2"
        >
          <span className={`grid size-7 shrink-0 place-items-center rounded-full ${x.c}`}>
            <x.i size={14} />
          </span>
          <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{x.t}</span>
          <span
            className={`shrink-0 rounded-md px-2 py-1 text-[13px] font-semibold ${x.p ? 'bg-accent text-white' : 'border border-line-strong'}`}
          >
            {x.b}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Dekoratívny „QR“ – nie je to skutočný platobný kód. */
function FalosnyQr({ className = '' }: { className?: string }) {
  const m = [
    '1111111010101111111',
    '1000001001101000001',
    '1011101011001011101',
    '1011101000101011101',
    '1011101010101011101',
    '1000001011001000001',
    '1111111010101111111',
    '0000000011100000000',
    '1101011101011010110',
    '0110100010110101001',
    '1011011101001110110',
    '0000000010110010011',
    '1111111001011010101',
    '1000001011100101100',
    '1011101000111010011',
    '1011101011010101110',
    '1011101001101011001',
    '1000001010010110100',
    '1111111011101001011',
  ]
  return (
    <svg viewBox="0 0 19 19" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect width="19" height="19" fill="#fff" />
      {m.flatMap((r, y) =>
        [...r].map((v, x) =>
          v === '1' ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#1B1F22" />
          ) : null,
        ),
      )}
    </svg>
  )
}

function IlustraciaTelefon() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto w-44 rounded-[26px] border-[6px] border-[#1B1F22] bg-white p-3 text-[#1B1F22] shadow-[0_16px_40px_-24px_rgba(27,31,34,0.6)]"
    >
      <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#E2DFD8]" />
      <p className="text-center text-[13px] font-semibold text-[#565C61]">Nájom za december</p>
      <FalosnyQr className="mx-auto my-2 w-24" />
      <p className="num text-center text-lg font-extrabold">545,00 €</p>
      <span className="mt-2 block rounded-lg bg-[#48604A] py-1.5 text-center text-[13px] font-semibold text-white">
        Zaplatiť v banke
      </span>
    </div>
  )
}

/* ---------- Karta roly ---------- */

interface KartaProps {
  nadpis: string
  veta: string
  body: { i: Ikona; t: string }[]
  tlacidlo: string
  kam: string
  varianta: 'primary' | 'ok'
  ilustracia: ReactNode
  pozadie: string
  doplnok?: ReactNode
}

function KartaRoly({
  nadpis,
  veta,
  body,
  tlacidlo,
  kam,
  varianta,
  ilustracia,
  pozadie,
  doplnok,
}: KartaProps) {
  const navigate = useNavigate()
  return (
    <article
      onClick={(e) => {
        // celá karta je klikateľná; vnútorné odkazy a tlačidlá fungujú samostatne
        if (!(e.target as HTMLElement).closest('a, button')) navigate(kam)
      }}
      className={`relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[20px] border border-line p-5 transition-[filter,border-color] hover:border-line-strong hover:brightness-[0.97] sm:p-7 ${pozadie}`}
    >
      <Vrstevnice className="pointer-events-none absolute -right-48 -bottom-24 w-[560px] opacity-70" />
      <div className="relative flex flex-1 flex-col">
        <h2 className="text-[28px] leading-tight font-extrabold sm:text-[32px]">{nadpis}</h2>
        <p className="mt-2 text-lg">{veta}</p>
        <ul className="mt-5 space-y-3">
          {body.map((b) => (
            <li key={b.t} className="flex items-center gap-3 text-base font-medium">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface">
                <b.i
                  size={18}
                  className={varianta === 'ok' ? 'text-ok-ink' : 'text-accent-ink'}
                  aria-hidden
                />
              </span>
              {b.t}
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <Link to={kam} className={triedyTlacidla(varianta, 'lg', 'w-full sm:w-auto')}>
            {tlacidlo}
          </Link>
          {doplnok}
        </div>
        <div className="mt-auto pt-6">{ilustracia}</div>
      </div>
    </article>
  )
}

/* ---------- Mini obrazovky ku krokom ---------- */

function MiniObrazovka({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="h-28 overflow-hidden rounded-[12px] border border-line bg-bg p-3"
    >
      {children}
    </div>
  )
}
const Riadok = ({ w, tmavy }: { w: string; tmavy?: boolean }) => (
  <span
    className={`block h-2 rounded-full ${tmavy ? 'bg-ink/70' : 'bg-line-strong'}`}
    style={{ width: w }}
  />
)

const KROKY: { nadpis: string; veta: string; obrazok: ReactNode }[] = [
  {
    nadpis: 'Inzerát',
    veta: 'Napíšete ho raz a skopírujete na Nehnuteľnosti.sk, Bazoš aj Facebook.',
    obrazok: (
      <MiniObrazovka>
        <div className="space-y-1.5">
          <Riadok w="70%" tmavy />
          <Riadok w="95%" />
          <Riadok w="85%" />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {['Nehnuteľnosti', 'Bazoš', 'Facebook'].map((p) => (
            <span
              key={p}
              className="rounded-md border border-line-strong bg-surface px-1.5 py-0.5 text-[13px] font-semibold"
            >
              {p}
            </span>
          ))}
        </div>
      </MiniObrazovka>
    ),
  },
  {
    nadpis: 'Výber nájomníka',
    veta: 'Prihlášky porovnáte vedľa seba aj s pomerom nájmu k príjmu.',
    obrazok: (
      <MiniObrazovka>
        {[
          ['Martina Š.', '29 %', 'bg-ok-soft text-ok-ink'],
          ['Daniel K.', '50 %', 'bg-err-soft text-err-ink'],
        ].map(([m, p, c]) => (
          <div
            key={m}
            className="mb-2 flex items-center justify-between rounded-lg border border-line bg-surface px-2 py-1.5 text-[13px] font-semibold"
          >
            <span>{m}</span>
            <span className={`rounded-md px-1.5 ${c}`}>{p}</span>
          </div>
        ))}
      </MiniObrazovka>
    ),
  },
  {
    nadpis: 'Zmluva',
    veta: 'Sprievodca podľa slovenských pravidiel, podpis a preberací protokol.',
    obrazok: (
      <MiniObrazovka>
        <div className="space-y-1.5">
          <Riadok w="50%" tmavy />
          <Riadok w="100%" />
          <Riadok w="90%" />
          <Riadok w="96%" />
        </div>
        <p className="mt-3 flex items-center gap-1 text-[13px] font-semibold text-ok-ink">
          <Check size={14} /> Podpísané oboma stranami
        </p>
      </MiniObrazovka>
    ),
  },
  {
    nadpis: 'Platby a vyúčtovanie',
    veta: 'QR kód na každý mesiac, upomienky a ročné vyúčtovanie energií.',
    obrazok: (
      <MiniObrazovka>
        <div className="flex items-center gap-3">
          <FalosnyQr className="w-20 shrink-0" />
          <div className="text-[13px]">
            <p className="font-semibold text-muted">December</p>
            <p className="num text-base font-extrabold">900,00 €</p>
            <p className="font-semibold text-ok-ink">Zaplatené</p>
          </div>
        </div>
      </MiniObrazovka>
    ),
  },
]

const OTAZKY = [
  [
    'Drží Nájomko moje peniaze?',
    'Nie. Nájomník platí priamo na váš účet. Nájomko len vytvorí QR kód a platbu spáruje.',
  ],
  [
    'Je to ako Airbnb?',
    'Nie. Nájomko je na dlhodobý nájom a nehľadá vám nájomníkov. Pomáha so všetkým, čo príde potom.',
  ],
  [
    'Pripája sa k mojej banke?',
    'Nie. Výpis si stiahnete ako súbor a nahráte ho. Platby sa spárujú samy.',
  ],
  [
    'Sú zmluvy právne v poriadku?',
    'Sú to vzory podľa slovenských pravidiel. Pred použitím ich dajte skontrolovať advokátovi.',
  ],
  ['Platí niečo nájomník?', 'Nie. Portál pre nájomníka je vždy zadarmo.'],
  [
    'Čo sa stane s údajmi neúspešných uchádzačov?',
    'Automaticky sa vymažú najneskôr po 6 mesiacoch.',
  ],
]

export default function Uvod() {
  const prejdi = usePrechodNaSekciu()
  return (
    <VerejneRozlozenie>
      <section aria-labelledby="kto" className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-10">
        <h1 id="kto" className="text-[32px] leading-tight font-extrabold sm:text-5xl">
          Ako vám Nájomko pomôže?
        </h1>
        <p className="mt-2 text-lg text-muted">Vyberte, kto ste. Demo je bez registrácie.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2 md:items-stretch">
          <KartaRoly
            nadpis="Prenajímam byt"
            veta="Nájomník, zmluva, platby a vyúčtovanie na jednom mieste. Bez Excelu a bez realitky."
            body={[
              { i: Megaphone, t: 'Inzerát a výber nájomníka' },
              { i: FileSignature, t: 'Zmluva podľa slovenských pravidiel' },
              { i: Wallet, t: 'QR platby priamo na váš účet' },
            ]}
            tlacidlo="Vyskúšať ako prenajímateľ"
            kam="/app"
            varianta="primary"
            pozadie="bg-bg"
            ilustracia={<IlustraciaUlohy />}
            doplnok={
              <button
                type="button"
                onClick={() => prejdi('cennik')}
                className="mt-1 flex min-h-11 items-center text-base font-semibold text-accent-ink underline underline-offset-4"
              >
                Cenník
              </button>
            }
          />
          <KartaRoly
            nadpis="Bývam v nájme"
            veta="Platba nájmu cez QR, zmluva v mobile a porucha nahlásená za minútu. Pre nájomníka zadarmo."
            body={[
              { i: QrCode, t: 'Zaplatiť nájom naskenovaním' },
              { i: Camera, t: 'Nahlásiť poruchu s fotkou' },
              { i: FileText, t: 'Zmluva a vyúčtovanie vždy po ruke' },
            ]}
            tlacidlo="Vyskúšať ako nájomník"
            kam="/najomnik"
            varianta="ok"
            pozadie="bg-ok-soft"
            ilustracia={<IlustraciaTelefon />}
            doplnok={
              <span className="mt-1 flex min-h-11 items-center text-base text-muted">
                Pozvánku vám pošle prenajímateľ.
              </span>
            }
          />
        </div>
      </section>

      <section
        id="ako"
        aria-labelledby="ako-h"
        className="scroll-mt-16 border-y border-line bg-surface"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 id="ako-h" className="text-3xl font-extrabold">
            Ako to funguje
          </h2>
          <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {KROKY.map((k, n) => (
              <li key={k.nadpis}>
                {k.obrazok}
                <h3 className="mt-3 text-lg font-bold">
                  <span className="num text-accent-ink">{n + 1}.</span> {k.nadpis}
                </h3>
                <p className="mt-1 text-base text-muted">{k.veta}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="cennik"
        aria-labelledby="cennik-h"
        className="mx-auto max-w-6xl scroll-mt-16 px-4 py-12 sm:px-6 sm:py-16"
      >
        <h2 id="cennik-h" className="text-3xl font-extrabold">
          Cenník
        </h2>
        <p className="mt-2 text-base text-muted">
          Realitka si za správu berie 10 až 15 % z nájmu. Nájomko má pevnú cenu.
        </p>
        <div
          className="-mx-4 mt-6 overflow-x-auto px-4 pb-2 md:mx-0 md:overflow-visible md:px-0"
          role="region"
          aria-label="Plány, posuňte do strany"
          tabIndex={0}
        >
          <ul className="flex snap-x snap-mandatory gap-3 md:grid md:grid-cols-3">
            {PLANY.map((p) => (
              <li
                key={p.id}
                className={`flex w-[78%] shrink-0 snap-center flex-col rounded-card border bg-surface p-5 md:w-auto ${p.id === 'start' ? 'border-ink' : 'border-line'}`}
              >
                <h3 className="text-xl font-bold">{p.nazov}</h3>
                <p className="num mt-2 text-4xl font-extrabold">
                  {p.mesacne ? eur(p.mesacne) : '0 €'}
                  <span className="text-base font-medium text-muted"> / mes.</span>
                </p>
                <p className="text-sm text-muted">
                  {p.rocne ? `alebo ${eur(p.rocne, 0)} ročne` : 'navždy'}
                </p>
                <ul className="mt-4 flex-1 space-y-1.5 text-base">
                  {p.funkcie.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check size={18} className="mt-0.5 shrink-0 text-ok-ink" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-base">
          Jednorazovo:{' '}
          {JEDNORAZOVE_SLUZBY.map((s) => `${s.nazov.toLowerCase()} ${eur(s.cena, 0)}`).join(' · ')}.
          Nájomník neplatí nikdy.
        </p>
      </section>

      <section
        id="sukromie"
        aria-labelledby="sukromie-h"
        className="scroll-mt-16 bg-ink text-surface"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 id="sukromie-h" className="text-3xl font-extrabold text-surface">
            Súkromie a bezpečnosť
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { i: ShieldCheck, t: 'Žiadne sledovanie ani reklama.' },
              { i: Server, t: 'Údaje budú uložené v Európskej únii.' },
              { i: Lock, t: 'Nepýtame rodné čísla ani kópie dokladov.' },
              { i: Wallet, t: 'Peniaze idú priamo na váš účet, nie cez nás.' },
            ].map((x) => (
              <li key={x.t} className="flex items-start gap-3 text-lg">
                <x.i
                  size={24}
                  aria-hidden
                  className="mt-0.5 shrink-0 text-[#F08A5D] dark:text-accent"
                />
                {x.t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq" className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 id="faq" className="text-3xl font-extrabold">
          Časté otázky
        </h2>
        <div className="mt-5 divide-y divide-line border-y border-line">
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
              <p className="pb-4 text-base text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="zaver" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="rounded-[20px] border border-line bg-surface p-6 text-center sm:p-10">
          <h2 id="zaver" className="text-2xl font-extrabold sm:text-3xl">
            Pozrite sa, ako to vyzerá
          </h2>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/app" className={triedyTlacidla('primary', 'lg')}>
              Vyskúšať ako prenajímateľ
            </Link>
            <Link to="/najomnik" className={triedyTlacidla('ok', 'lg')}>
              Vyskúšať ako nájomník
            </Link>
          </div>
        </div>
      </section>
    </VerejneRozlozenie>
  )
}

