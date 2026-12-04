import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Download,
  RotateCcw,
  Trash2,
  UserPlus,
  ChevronRight,
  ArrowLeft,
  Compass,
} from 'lucide-react'
import { usePrehliadka } from '../../components/Prehliadka'
import { useDb } from '../../store/databaza'
import { useUi } from '../../store/ui'
import { datumCas, eur, cislo } from '../../domain/format'
import { noveId } from '../../domain/id'
import { jePlatnyIban } from '../../domain/vypocty/iban'
import type { ClenTimu, Databaza } from '../../domain/typy'
import { PLANY, JEDNORAZOVE_SLUZBY } from '../../config/ceny'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Pole, TextovePole, Vyber, Zaskrtavatko } from '../../components/ui/Pole'
import { Stitok } from '../../components/ui/Stitok'
import { Dialog } from '../../components/ui/Dialog'
import { Upozornenie } from '../../components/ui/Stavy'
import { naCsv, stiahniSubor } from '../../utils/obrazok'

const SEKCIE = [
  ['profil', 'Profil'],
  ['sablony', 'Šablóny správ'],
  ['upozornenia', 'Upozornenia'],
  ['tim', 'Tím a roly'],
  ['plan', 'Plán'],
  ['sukromie', 'Súkromie'],
  ['aktivity', 'História aktivít'],
  ['demo', 'Zobrazenie a demo'],
] as const

const SPRACOVATELIA = [
  ['Poskytovateľ hostingu a databázy (EÚ)', 'Uloženie údajov aplikácie', 'ukážka – doplní sa'],
  ['Poskytovateľ e-mailov (EÚ)', 'Odosielanie pripomienok a notifikácií', 'ukážka – doplní sa'],
  ['Poskytovateľ SMS brány', 'SMS pripomienky', 'ukážka – doplní sa'],
]

const PRAVA_ROLI: Record<ClenTimu['rola'], string> = {
  vlastnik: 'Všetko vrátane fakturácie a vymazania účtu',
  spolumajitel: 'Byty, platby, náklady, údržba. Bez fakturácie a mazania.',
  spravca: 'Údržba, správy a záujemcovia. Bez financií a zmlúv.',
}

const OBSAH: Record<(typeof SEKCIE)[number][0], () => React.ReactElement> = {
  profil: Profil,
  sablony: Sablony,
  upozornenia: Upozornenia,
  tim: Tim,
  plan: PlanSekcia,
  sukromie: Sukromie,
  aktivity: Aktivity,
  demo: Demo,
}
const POPISY: Record<(typeof SEKCIE)[number][0], string> = {
  profil: 'Meno, IBAN a kontakt',
  sablony: 'Texty pripomienok a správ',
  upozornenia: 'Automatické pripomienky, úrok',
  tim: 'Spolumajiteľ, správca',
  plan: 'Váš plán a cenník',
  sukromie: 'Export a vymazanie údajov',
  aktivity: 'Kto čo kedy urobil',
  demo: 'Tmavý režim, prehliadka, obnovenie',
}

export default function Nastavenia() {
  const [params, setParams] = useSearchParams()
  const s = params.get('s') as (typeof SEKCIE)[number][0] | null
  const aktivna = s && s in OBSAH ? s : 'profil'
  const Obsah = OBSAH[aktivna]
  return (
    <div>
      <Hlavicka nadpis="Nastavenia" popis="Váš profil, pripomienky, tím a súkromie." />
      <div className="lg:grid lg:grid-cols-[240px_1fr] lg:items-start lg:gap-8">
        <nav aria-label="Sekcie nastavení" className={s ? 'hidden lg:block' : ''}>
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface lg:sticky lg:top-6">
            {SEKCIE.map(([id, n]) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={id === aktivna && !!s ? 'page' : undefined}
                  onClick={() => setParams({ s: id })}
                  className={`flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-2 ${id === aktivna ? 'lg:bg-accent-soft lg:text-accent-ink' : ''}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{n}</span>
                    <span className="block text-sm text-muted lg:hidden">{POPISY[id]}</span>
                  </span>
                  <ChevronRight size={18} aria-hidden className="text-muted lg:hidden" />
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className={s ? '' : 'hidden lg:block'}>
          {s && (
            <button
              type="button"
              onClick={() => setParams({})}
              className="mb-3 inline-flex min-h-11 items-center gap-1 text-base font-semibold text-muted lg:hidden"
            >
              <ArrowLeft size={18} aria-hidden /> Späť na nastavenia
            </button>
          )}
          <Obsah key={aktivna} />
        </div>
      </div>
    </div>
  )
}

function Profil() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const p = db.prenajimatel
  const [f, setF] = useState({
    meno: p.meno,
    firma: p.firma ?? '',
    ico: p.ico ?? '',
    iban: p.iban,
    adresa: p.adresa,
    email: p.email,
    telefon: p.telefon,
  })
  const [chyby, setChyby] = useState<Record<string, string>>({})
  const uloz = () => {
    const ch: Record<string, string> = {}
    if (!f.meno.trim()) ch.meno = 'Zadajte meno.'
    if (!jePlatnyIban(f.iban)) ch.iban = 'IBAN nie je platný. Skontrolujte ho (SK + 22 číslic).'
    if (f.ico && !/^\d{8}$/.test(f.ico.replace(/\s/g, ''))) ch.ico = 'IČO má 8 číslic.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) ch.email = 'Zadajte platný e-mail.'
    setChyby(ch)
    if (Object.keys(ch).length) return
    const iban = f.iban.replace(/\s/g, '').toUpperCase()
    zmen(
      (d) => {
        d.prenajimatel = {
          ...d.prenajimatel,
          ...f,
          firma: f.firma || undefined,
          ico: f.ico || undefined,
          iban,
          ibanUkazkovy: iban === d.prenajimatel.iban ? d.prenajimatel.ibanUkazkovy : false,
        }
      },
      { aktivita: 'Upravil profil', toast: 'Profil je uložený.' },
    )
  }
  return (
    <Sekcia nadpis="Profil prenajímateľa">
      <Karta className="p-4 sm:p-5">
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            uloz()
          }}
        >
          <Pole
            label="Meno a priezvisko"
            value={f.meno}
            onChange={(e) => setF({ ...f, meno: e.target.value })}
            chyba={chyby.meno}
          />
          <Pole
            label="Firma (nepovinné)"
            value={f.firma}
            onChange={(e) => setF({ ...f, firma: e.target.value })}
          />
          <Pole
            label="IČO (nepovinné)"
            inputMode="numeric"
            value={f.ico}
            onChange={(e) => setF({ ...f, ico: e.target.value })}
            chyba={chyby.ico}
          />
          <Pole
            label="IBAN na platby nájmu"
            value={f.iban}
            onChange={(e) => setF({ ...f, iban: e.target.value })}
            chyba={chyby.iban}
            napoveda={
              p.ibanUkazkovy
                ? 'Teraz je nastavený ukážkový IBAN.'
                : 'Použije sa v QR kódoch PAY by square.'
            }
          />
          <Pole
            label="Adresa"
            value={f.adresa}
            onChange={(e) => setF({ ...f, adresa: e.target.value })}
          />
          <Pole
            label="E-mail"
            type="email"
            value={f.email}
            onChange={(e) => setF({ ...f, email: e.target.value })}
            chyba={chyby.email}
          />
          <Pole
            label="Telefón"
            type="tel"
            value={f.telefon}
            onChange={(e) => setF({ ...f, telefon: e.target.value })}
          />
          <div className="sm:col-span-2">
            <Tlacidlo type="submit">Uložiť profil</Tlacidlo>
          </div>
        </form>
      </Karta>
    </Sekcia>
  )
}

function Sablony() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [id, setId] = useState(db.sablony[0]?.id ?? '')
  const s = db.sablony.find((x) => x.id === id)
  const [text, setText] = useState(s?.text ?? '')
  return (
    <Sekcia nadpis="Šablóny správ">
      <Karta className="space-y-4 p-4 sm:p-5">
        <Vyber
          label="Šablóna"
          value={id}
          onChange={(e) => {
            setId(e.target.value)
            setText(db.sablony.find((x) => x.id === e.target.value)?.text ?? '')
          }}
        >
          {db.sablony.map((x) => (
            <option key={x.id} value={x.id}>
              {x.nazov}
            </option>
          ))}
        </Vyber>
        <TextovePole
          label="Text"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          napoveda="Zástupné znaky v {zátvorkách} sa nahradia údajmi: {oslovenie}, {suma}, {mesiac}, {splatnost}, {iban}, {vs}, {byt}, {odkaz}, {prenajimatel}."
        />
        <Tlacidlo
          onClick={() =>
            zmen(
              (d) => {
                d.sablony.find((x) => x.id === id)!.text = text
              },
              { toast: 'Šablóna je uložená.' },
            )
          }
        >
          Uložiť šablónu
        </Tlacidlo>
      </Karta>
    </Sekcia>
  )
}

function Upozornenia() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const n = db.nastavenia
  const [urok, setUrok] = useState(String(n.urokPercent).replace('.', ','))
  const nastav = (z: Partial<typeof n>) =>
    zmen(
      (d) => {
        d.nastavenia = { ...d.nastavenia, ...z }
      },
      { toast: 'Nastavenie je uložené.' },
    )
  return (
    <Sekcia nadpis="Upozornenia a pripomienky">
      <Karta className="space-y-3 p-4 sm:p-5">
        <Zaskrtavatko
          label={`Pripomienka ${n.dniPred} dni pred splatnosťou`}
          popis="Nájomníkovi príde krátke upozornenie (v deme sa len zapíše)."
          checked={n.pripomienkaPredSplatnostou}
          onChange={(e) => nastav({ pripomienkaPredSplatnostou: e.target.checked })}
        />
        <Zaskrtavatko
          label={`Pripomienka ${n.dniPo} dní po splatnosti`}
          popis="Ak platba neprišla."
          checked={n.pripomienkaPoSplatnosti}
          onChange={(e) => nastav({ pripomienkaPoSplatnosti: e.target.checked })}
        />
        <Zaskrtavatko
          label="Posielať mi denný súhrn e-mailom"
          checked={n.upozorneniaEmail}
          onChange={(e) => nastav({ upozorneniaEmail: e.target.checked })}
        />
        <form
          className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault()
            const v = cislo(urok)
            if (v >= 0 && v < 100) nastav({ urokPercent: v })
          }}
        >
          <div className="sm:w-64">
            <Pole
              label="Úrok z omeškania (% ročne)"
              inputMode="decimal"
              value={urok}
              onChange={(e) => setUrok(e.target.value)}
            />
          </div>
          <Tlacidlo type="submit" varianta="secondary">
            Uložiť sadzbu
          </Tlacidlo>
        </form>
        <Upozornenie className="text-sm">
          Sadzba úroku z omeškania sa mení podľa základnej sadzby ECB a nariadenia vlády. Pred
          použitím ju overte podľa aktuálnych predpisov.
        </Upozornenie>
      </Karta>
    </Sekcia>
  )
}

function Tim() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [novy, setNovy] = useState(false)
  const [f, setF] = useState({ meno: '', email: '', rola: 'spravca' as ClenTimu['rola'] })
  const plus = db.prenajimatel.plan === 'plus'
  return (
    <Sekcia nadpis="Tím a roly" akcia={<Stitok ton="accent">Plán Plus</Stitok>}>
      <Karta className="space-y-4 p-4 sm:p-5">
        {!plus && (
          <Upozornenie ton="info">
            Tím je súčasťou plánu Plus. V deme si ho môžete vyskúšať.
          </Upozornenie>
        )}
        <ul className="divide-y divide-line">
          {db.tim.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span>
                <span className="block font-semibold">{c.meno}</span>
                <span className="text-sm text-muted">
                  {c.email} · {PRAVA_ROLI[c.rola]}
                </span>
              </span>
              <span className="flex items-center gap-1">
                <Stitok>
                  {c.rola === 'vlastnik'
                    ? 'Vlastník'
                    : c.rola === 'spolumajitel'
                      ? 'Spolumajiteľ'
                      : 'Správca'}
                </Stitok>
                {c.rola !== 'vlastnik' && (
                  <button
                    type="button"
                    className="grid size-11 place-items-center rounded-full text-muted hover:bg-surface-2"
                    aria-label={`Odobrať ${c.meno}`}
                    onClick={() =>
                      zmen(
                        (d) => {
                          d.tim = d.tim.filter((x) => x.id !== c.id)
                        },
                        {
                          aktivita: `Odobral člena tímu ${c.meno}`,
                          toast: `${c.meno} už nemá prístup.`,
                        },
                      )
                    }
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
        <Tlacidlo varianta="secondary" ikona={<UserPlus size={18} />} onClick={() => setNovy(true)}>
          Pozvať do tímu
        </Tlacidlo>
      </Karta>
      {novy && (
        <Dialog
          otvoreny
          zatvor={() => setNovy(false)}
          nadpis="Pozvať do tímu"
          paticka={
            <>
              <Tlacidlo varianta="secondary" onClick={() => setNovy(false)}>
                Zrušiť
              </Tlacidlo>
              <Tlacidlo
                onClick={() => {
                  if (!f.meno.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) return
                  zmen(
                    (d) => {
                      d.tim.push({
                        id: noveId('t-'),
                        meno: f.meno.trim(),
                        email: f.email.trim(),
                        rola: f.rola,
                        prava: [],
                      })
                    },
                    {
                      aktivita: `Pozval ${f.meno.trim()} do tímu`,
                      toast: 'Pozvánka odoslaná (v deme len zaznamenaná).',
                    },
                  )
                  setNovy(false)
                }}
              >
                Pozvať
              </Tlacidlo>
            </>
          }
        >
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <Pole
              label="Meno"
              value={f.meno}
              onChange={(e) => setF({ ...f, meno: e.target.value })}
              autoFocus
            />
            <Pole
              label="E-mail"
              type="email"
              value={f.email}
              onChange={(e) => setF({ ...f, email: e.target.value })}
            />
            <Vyber
              label="Rola"
              value={f.rola}
              onChange={(e) => setF({ ...f, rola: e.target.value as ClenTimu['rola'] })}
            >
              <option value="spolumajitel">Spolumajiteľ</option>
              <option value="spravca">Správca</option>
            </Vyber>
            <p className="text-sm text-muted">{PRAVA_ROLI[f.rola]}</p>
          </form>
        </Dialog>
      )}
    </Sekcia>
  )
}

function PlanSekcia() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  return (
    <Sekcia nadpis="Plán a fakturácia">
      <ul className="grid gap-3 md:grid-cols-3">
        {PLANY.map((p) => {
          const aktivny = db.prenajimatel.plan === p.id
          return (
            <li key={p.id}>
              <Karta
                className={`h-full space-y-3 p-4 ${aktivny ? 'border-accent ring-2 ring-accent/25' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{p.nazov}</h3>
                  {aktivny && <Stitok ton="accent">Váš plán</Stitok>}
                </div>
                <p className="num text-2xl font-extrabold">
                  {p.mesacne ? `${eur(p.mesacne)}` : 'Zdarma'}
                  <span className="text-base font-medium text-muted">
                    {p.mesacne ? ' / mes.' : ''}
                  </span>
                </p>
                {p.rocne > 0 && <p className="text-sm text-muted">alebo {eur(p.rocne, 0)} ročne</p>}
                <ul className="list-disc space-y-0.5 pl-5 text-base">
                  {p.funkcie.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                {!aktivny && (
                  <Tlacidlo
                    varianta="secondary"
                    plnaSirka
                    onClick={() =>
                      zmen(
                        (d) => {
                          d.prenajimatel.plan = p.id
                        },
                        { toast: `Demo: plán zmenený na ${p.nazov}. Nič sa neplatí.` },
                      )
                    }
                  >
                    Prepnúť (demo)
                  </Tlacidlo>
                )}
              </Karta>
            </li>
          )
        })}
      </ul>
      <Karta className="p-4">
        <h3 className="font-bold">Jednorazové služby</h3>
        <ul className="mt-2 space-y-1 text-base">
          {JEDNORAZOVE_SLUZBY.map((s) => (
            <li key={s.id} className="flex justify-between gap-3">
              <span>{s.nazov}</span>
              <span className="num font-semibold">{eur(s.cena, 0)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">
          Demo: fakturácia je len na ukážku, nič sa neplatí.
        </p>
      </Karta>
    </Sekcia>
  )
}

function exportCsvVsetko(db: Databaza) {
  const kolekcie = [
    'byty',
    'najomnici',
    'uchadzaci',
    'zmluvy',
    'predpisy',
    'platby',
    'vydavky',
    'odpocty',
    'poruchy',
    'spravy',
    'aktivity',
  ] as const
  const riadky: (string | number)[][] = [['Kolekcia', 'Záznam (JSON)']]
  for (const k of kolekcie) for (const z of db[k] as unknown[]) riadky.push([k, JSON.stringify(z)])
  stiahniSubor('najomko-udaje.csv', naCsv(riadky), 'text/csv')
}

function Sukromie() {
  const db = useDb((s) => s.db)
  const vymazVsetko = useDb((s) => s.vymazVsetko)
  const navigate = useNavigate()
  const [potvrdit, setPotvrdit] = useState(false)
  const [text, setText] = useState('')
  return (
    <Sekcia nadpis="Súkromie a vaše údaje">
      <Karta className="space-y-4 p-4 sm:p-5">
        <p className="text-base">
          Nájomko nepoužíva reklamné ani analytické sledovače. Ste prevádzkovateľ údajov svojich
          nájomníkov, Nájomko je váš sprostredkovateľ.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Tlacidlo
            varianta="secondary"
            ikona={<Download size={18} />}
            onClick={() =>
              stiahniSubor('najomko-udaje.json', JSON.stringify(db, null, 2), 'application/json')
            }
          >
            Export všetkých údajov (JSON)
          </Tlacidlo>
          <Tlacidlo
            varianta="secondary"
            ikona={<Download size={18} />}
            onClick={() => exportCsvVsetko(db)}
          >
            Export (CSV)
          </Tlacidlo>
        </div>
        <div>
          <h3 className="mb-2 font-bold">Zoznam spracovateľov</h3>
          <ul className="divide-y divide-line rounded-[12px] border border-line text-base">
            {SPRACOVATELIA.map(([n, u, s]) => (
              <li key={n} className="px-3 py-2">
                <span className="font-medium">{n}</span>
                <span className="block text-sm text-muted">
                  {u} · {s}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-line pt-4">
          <h3 className="font-bold text-err-ink">Vymazanie účtu</h3>
          <p className="mt-1 text-base">
            Vymaže všetky údaje z tohto prehliadača. V deme sa potom načítajú nové ukážkové dáta.
          </p>
          <Tlacidlo
            varianta="danger"
            className="mt-3"
            ikona={<Trash2 size={18} />}
            onClick={() => setPotvrdit(true)}
          >
            Vymazať účet
          </Tlacidlo>
        </div>
      </Karta>
      {potvrdit && (
        <Dialog
          otvoreny
          zatvor={() => setPotvrdit(false)}
          nadpis="Naozaj vymazať účet?"
          paticka={
            <>
              <Tlacidlo varianta="secondary" onClick={() => setPotvrdit(false)}>
                Nechať tak
              </Tlacidlo>
              <Tlacidlo
                varianta="danger"
                disabled={text !== 'VYMAZAŤ'}
                onClick={() => {
                  vymazVsetko()
                  navigate('/')
                }}
              >
                Vymazať natrvalo
              </Tlacidlo>
            </>
          }
        >
          <p>Táto akcia sa nedá vrátiť. Pred vymazaním si môžete stiahnuť export údajov.</p>
          <div className="mt-4">
            <Pole
              label="Pre potvrdenie napíšte VYMAZAŤ"
              value={text}
              onChange={(e) => setText(e.target.value)}
              autoComplete="off"
            />
          </div>
        </Dialog>
      )}
    </Sekcia>
  )
}

function Aktivity() {
  const db = useDb((s) => s.db)
  const [vsetky, setVsetky] = useState(false)
  const zoznam = [...db.aktivity].sort((a, b) => b.cas.localeCompare(a.cas))
  return (
    <Sekcia nadpis="História aktivít">
      <Karta>
        <ol className="divide-y divide-line">
          {(vsetky ? zoznam : zoznam.slice(0, 10)).map((a) => (
            <li key={a.id} className="px-4 py-3">
              <p className="text-base">{a.akcia}</p>
              <p className="text-sm text-muted">
                {a.kto} · {datumCas(a.cas)}
              </p>
            </li>
          ))}
        </ol>
        {zoznam.length > 10 && (
          <div className="border-t border-line p-2">
            <Tlacidlo varianta="ghost" plnaSirka onClick={() => setVsetky(!vsetky)}>
              {vsetky ? 'Zobraziť menej' : `Zobraziť všetko (${zoznam.length})`}
            </Tlacidlo>
          </div>
        )}
      </Karta>
      <p className="text-sm text-muted">V ostrej verzii sa záznamy nebudú dať meniť ani mazať.</p>
    </Sekcia>
  )
}

function Demo() {
  const obnovDemo = useDb((s) => s.obnovDemo)
  const navigate = useNavigate()
  const { tema, nastavTemu } = useUi()
  const [potvrdit, setPotvrdit] = useState(false)
  return (
    <Sekcia nadpis="Zobrazenie a demo">
      <Karta className="space-y-4 p-4 sm:p-5">
        <Zaskrtavatko
          label="Tmavý režim"
          checked={tema === 'tmava'}
          onChange={(e) => nastavTemu(e.target.checked ? 'tmava' : 'svetla')}
        />
        <div className="border-t border-line pt-4">
          <p className="text-base">Krátka prehliadka v 3 krokoch ukáže, kde čo nájdete.</p>
          <Tlacidlo
            className="mt-3"
            varianta="secondary"
            ikona={<Compass size={18} />}
            onClick={() => {
              usePrehliadka.getState().spusti()
              navigate('/app')
            }}
          >
            Spustiť prehliadku znova
          </Tlacidlo>
        </div>
        <div className="border-t border-line pt-4">
          <p className="text-base">
            Vráti všetky údaje do pôvodného stavu dema. Vaše zmeny sa stratia.
          </p>
          <Tlacidlo
            className="mt-3"
            varianta="secondary"
            ikona={<RotateCcw size={18} />}
            onClick={() => setPotvrdit(true)}
          >
            Obnoviť demo dáta
          </Tlacidlo>
        </div>
      </Karta>
      {potvrdit && (
        <Dialog
          otvoreny
          zatvor={() => setPotvrdit(false)}
          nadpis="Obnoviť demo dáta?"
          paticka={
            <>
              <Tlacidlo varianta="secondary" onClick={() => setPotvrdit(false)}>
                Zrušiť
              </Tlacidlo>
              <Tlacidlo
                onClick={() => {
                  obnovDemo()
                  setPotvrdit(false)
                }}
              >
                Obnoviť
              </Tlacidlo>
            </>
          }
        >
          <p>
            Všetky zmeny, ktoré ste v deme urobili, sa stratia. Spätná väzba zostane, ak ste ju
            exportovali.
          </p>
        </Dialog>
      )}
    </Sekcia>
  )
}
