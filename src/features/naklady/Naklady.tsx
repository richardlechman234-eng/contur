import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Plus, Receipt, Download, Trash2, ChevronDown } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { dnes, mesiacZ, posunMesiac } from '../../domain/datumy'
import { eur, datum, cislo, mesiac, mesiacKratko, percento } from '../../domain/format'
import { noveId } from '../../domain/id'
import { danovyPrehlad, vynosBytu } from '../../domain/vypocty/dane'
import { NAZVY_KATEGORII, type KategoriaVydavku, type Databaza, type Vydavok } from '../../domain/typy'
import { PRAVNE } from '../../config/pravne'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Zalozky } from '../../components/ui/Zalozky'
import { Dialog } from '../../components/ui/Dialog'
import { Pole, Vyber } from '../../components/ui/Pole'
import { Prazdne, Upozornenie } from '../../components/ui/Stavy'
import { TlacovyDokument } from '../../components/Tlac'
import { naCsv, stiahniSubor, zmensiObrazok } from '../../utils/obrazok'

type Zal = 'vydavky' | 'dane' | 'grafy'

/** Prijaté platby (nájom + zálohy) za obdobie, voliteľne pre byt. */
function prijmy(db: Databaza, od: string, do_: string, bytId?: string) {
  return db.platby
    .filter((p) => p.predpisId && p.datum >= od && p.datum <= do_)
    .filter((p) => !bytId || db.predpisy.find((x) => x.id === p.predpisId)?.bytId === bytId)
    .reduce((s, p) => s + p.suma, 0)
}

function SuhrnRoka() {
  const db = useDb((s) => s.db)
  const rok = dnes().slice(0, 4)
  const p = prijmy(db, `${rok}-01-01`, `${rok}-12-31`)
  const v = db.vydavky.filter((x) => x.datum.startsWith(rok)).reduce((s, x) => s + x.suma, 0)
  return (
    <section aria-label={`Súhrn roka ${rok}`}>
      <dl className="grid grid-cols-3 gap-2">
        {[['Príjmy', p, 'text-ok-ink'], ['Výdavky', v, ''], ['Zisk', p - v, p - v < 0 ? 'text-err-ink' : '']].map(([n, x, c]) => (
          <Karta key={n as string} className="px-2 py-3 text-center">
            <dt className="text-[13px] text-muted">{n as string} {rok}</dt>
            <dd className={`num mt-0.5 text-base font-bold sm:text-xl ${c}`}>{eur(x as number)}</dd>
          </Karta>
        ))}
      </dl>
    </section>
  )
}

export default function Naklady() {
  const [zal, setZal] = useState<Zal>('vydavky')
  return (
    <div className="space-y-5">
      <Hlavicka nadpis="Náklady a dane" popis="Výdavky za byty a podklad pre daňové priznanie." />
      <SuhrnRoka />
      <Zalozky
        label="Časti"
        hodnota={zal}
        zmen={setZal}
        moznosti={[
          { id: 'vydavky', nazov: 'Výdavky' },
          { id: 'dane', nazov: 'Daňový prehľad' },
          { id: 'grafy', nazov: 'Grafy a výnos' },
        ]}
      />
      {zal === 'vydavky' && <Vydavky />}
      {zal === 'dane' && <Dane />}
      {zal === 'grafy' && <Grafy />}
    </div>
  )
}

function RiadokVydavku({ v, db, ukazDoklad, zmaz }: { v: Vydavok; db: Databaza; ukazDoklad: (d: string) => void; zmaz: () => void }) {
  return (
    <li className="flex items-center gap-2 px-4 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="font-medium">{v.popis}</p>
        <p className="text-sm text-muted">{datum(v.datum)} · {NAZVY_KATEGORII[v.kategoria]} · {db.byty.find((b) => b.id === v.bytId)?.mesto}</p>
      </div>
      <span className="num font-semibold">{eur(v.suma)}</span>
      {v.doklad ? (
        <button type="button" className="grid size-11 place-items-center rounded-full text-ok-ink hover:bg-surface-2" aria-label={`Zobraziť doklad: ${v.popis}`} onClick={() => ukazDoklad(v.doklad!)}><Receipt size={18} /></button>
      ) : (
        <span className={`grid size-11 place-items-center text-sm font-bold ${v.bezDokladuOk ? 'text-muted' : 'text-warn-ink'}`} title={v.bezDokladuOk ? 'Bez dokladu (trvalý príkaz)' : 'Chýba doklad'}>
          <span aria-hidden>{v.bezDokladuOk ? '–' : '!'}</span><span className="sr-only">{v.bezDokladuOk ? 'Bez dokladu' : 'Chýba doklad'}</span>
        </span>
      )}
      <button type="button" className="grid size-11 place-items-center rounded-full text-muted hover:bg-surface-2" aria-label={`Zmazať výdavok ${v.popis}`} onClick={zmaz}><Trash2 size={18} /></button>
    </li>
  )
}

function Vydavky() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [byt, setByt] = useState('')
  const [kat, setKat] = useState('')
  const [novy, setNovy] = useState(false)
  const [doklad, setDoklad] = useState<string | null>(null)
  const zoznam = db.vydavky.filter((v) => (!byt || v.bytId === byt) && (!kat || v.kategoria === kat)).sort((a, b) => b.datum.localeCompare(a.datum))
  const mesiace = Array.from(new Set(zoznam.map((v) => v.datum.slice(0, 7))))
  const zmaz = (v: Vydavok) => zmen((d) => { d.vydavky = d.vydavky.filter((x) => x.id !== v.id) }, { toast: 'Výdavok je zmazaný.', aktivita: `Zmazal výdavok „${v.popis}“` })

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Vyber label="Byt" value={byt} onChange={(e) => setByt(e.target.value)}><option value="">Všetky byty</option>{db.byty.map((b) => <option key={b.id} value={b.id}>{b.nazov}</option>)}</Vyber>
        <Vyber label="Kategória" value={kat} onChange={(e) => setKat(e.target.value)}><option value="">Všetky kategórie</option>{(Object.keys(NAZVY_KATEGORII) as KategoriaVydavku[]).map((k) => <option key={k} value={k}>{NAZVY_KATEGORII[k]}</option>)}</Vyber>
        <Tlacidlo ikona={<Plus size={18} />} onClick={() => setNovy(true)}>Pridať výdavok</Tlacidlo>
      </div>
      {zoznam.length === 0 ? <Prazdne nadpis="Zatiaľ tu nič nie je" text="Zapisujte opravy, fond opráv, poistenie a dane. Budú podkladom pre daňové priznanie." akcia={<Tlacidlo onClick={() => setNovy(true)}>Pridať prvý výdavok</Tlacidlo>} /> : (
        <div className="space-y-3">
          {mesiace.map((m, i) => {
            const polozky = zoznam.filter((v) => v.datum.startsWith(m))
            const opakovane = polozky.filter((v) => v.kategoria === 'fond-oprav' && v.bezDokladuOk)
            const ostatne = polozky.filter((v) => !opakovane.includes(v))
            const spolu = polozky.reduce((s, v) => s + v.suma, 0)
            return (
              <details key={m} open={i < 3} className="group rounded-card border border-line bg-surface">
                <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-4 py-2">
                  <span><span className="block font-bold capitalize">{mesiac(m)}</span><span className="text-sm text-muted">{polozky.length} {polozky.length === 1 ? 'položka' : polozky.length < 5 ? 'položky' : 'položiek'}</span></span>
                  <span className="flex items-center gap-2"><span className="num font-bold">{eur(spolu)}</span><ChevronDown size={20} aria-hidden className="text-muted transition-transform group-open:rotate-180" /></span>
                </summary>
                <ul className="divide-y divide-line border-t border-line">
                  {opakovane.length > 0 && (
                    <li>
                      <details className="group/op">
                        <summary className="flex min-h-14 cursor-pointer items-center gap-2 px-4 py-2.5">
                          <span className="min-w-0 flex-1"><span className="block font-medium">Fond opráv, mesačne, {opakovane.length} {opakovane.length === 1 ? 'byt' : opakovane.length < 5 ? 'byty' : 'bytov'}</span><span className="text-sm text-muted">Trvalý príkaz správcovi domu · rozbaliť</span></span>
                          <span className="num font-semibold">{eur(opakovane.reduce((s, v) => s + v.suma, 0))}</span>
                          <ChevronDown size={18} aria-hidden className="text-muted transition-transform group-open/op:rotate-180" />
                        </summary>
                        <ul className="divide-y divide-line bg-surface-2">{opakovane.map((v) => <RiadokVydavku key={v.id} v={v} db={db} ukazDoklad={setDoklad} zmaz={() => zmaz(v)} />)}</ul>
                      </details>
                    </li>
                  )}
                  {ostatne.map((v) => <RiadokVydavku key={v.id} v={v} db={db} ukazDoklad={setDoklad} zmaz={() => zmaz(v)} />)}
                </ul>
              </details>
            )
          })}
        </div>
      )}
      {novy && <NovyVydavok zavri={() => setNovy(false)} />}
      {doklad && (
        <Dialog otvoreny zatvor={() => setDoklad(null)} nadpis="Doklad">
          {doklad === 'demo' ? <p className="text-muted">V deme je doklad len označený ako priložený.</p> : <img src={doklad} alt="Doklad k výdavku" className="w-full rounded-lg" />}
        </Dialog>
      )}
    </div>
  )
}

function NovyVydavok({ zavri }: { zavri: () => void }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [f, setF] = useState({
    bytId: db.byty[0]?.id ?? '',
    kategoria: 'opravy' as KategoriaVydavku,
    popis: '',
    suma: '',
    datum: dnes(),
  })
  const [doklad, setDoklad] = useState<string>()
  const [chyby, setChyby] = useState<Record<string, string>>({})
  const uloz = () => {
    const ch: Record<string, string> = {}
    if (!f.popis.trim()) ch.popis = 'Napíšte, za čo ste platili.'
    if (!(cislo(f.suma) > 0)) ch.suma = 'Zadajte sumu.'
    setChyby(ch)
    if (Object.keys(ch).length) return
    zmen(
      (d) => {
        d.vydavky.push({
          id: noveId('v-'),
          ...f,
          popis: f.popis.trim(),
          suma: cislo(f.suma),
          doklad,
        })
      },
      {
        aktivita: `Zapísal výdavok „${f.popis.trim()}“ ${eur(cislo(f.suma))}`,
        toast: 'Výdavok je zapísaný.',
      },
    )
    zavri()
  }
  return (
    <Dialog
      otvoreny
      zatvor={zavri}
      nadpis="Nový výdavok"
      paticka={
        <>
          <Tlacidlo varianta="secondary" onClick={zavri}>
            Zrušiť
          </Tlacidlo>
          <Tlacidlo onClick={uloz}>Uložiť</Tlacidlo>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          uloz()
        }}
      >
        <Vyber label="Byt" value={f.bytId} onChange={(e) => setF({ ...f, bytId: e.target.value })}>
          {db.byty.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nazov}
            </option>
          ))}
        </Vyber>
        <Vyber
          label="Kategória"
          value={f.kategoria}
          onChange={(e) => setF({ ...f, kategoria: e.target.value as KategoriaVydavku })}
        >
          {(Object.keys(NAZVY_KATEGORII) as KategoriaVydavku[]).map((k) => (
            <option key={k} value={k}>
              {NAZVY_KATEGORII[k]}
            </option>
          ))}
        </Vyber>
        <Pole
          label="Popis"
          value={f.popis}
          onChange={(e) => setF({ ...f, popis: e.target.value })}
          chyba={chyby.popis}
        />
        <div className="grid grid-cols-2 gap-3">
          <Pole
            label="Suma (€)"
            inputMode="decimal"
            value={f.suma}
            onChange={(e) => setF({ ...f, suma: e.target.value })}
            chyba={chyby.suma}
          />
          <Pole
            label="Dátum"
            type="date"
            value={f.datum}
            onChange={(e) => setF({ ...f, datum: e.target.value })}
          />
        </div>
        <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-[12px] border border-line-strong font-semibold hover:bg-surface-2">
          {doklad ? 'Doklad priložený – zmeniť' : 'Odfotiť doklad'}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={async (e) => {
              const x = e.target.files?.[0]
              if (x) {
                try {
                  setDoklad(await zmensiObrazok(x))
                } catch (err) {
                  setChyby({ ...chyby, doklad: (err as Error).message })
                }
              }
            }}
          />
        </label>
        {chyby.doklad && (
          <p role="alert" className="text-sm text-err-ink">
            {chyby.doklad}
          </p>
        )}
      </form>
    </Dialog>
  )
}

function Dane() {
  const db = useDb((s) => s.db)
  const rokTeraz = Number(dnes().slice(0, 4))
  const [rok, setRok] = useState(rokTeraz - 1)
  const p = prijmy(db, `${rok}-01-01`, `${rok}-12-31`)
  const d = danovyPrehlad(rok, p, db.vydavky, PRAVNE.dane.oslobodenaSumaRocne)
  const poBytoch = db.byty.map((b) => ({
    byt: b,
    prijmy: prijmy(db, `${rok}-01-01`, `${rok}-12-31`, b.id),
    vydavky: db.vydavky
      .filter((v) => v.bytId === b.id && v.datum.startsWith(String(rok)))
      .reduce((s, v) => s + v.suma, 0),
  }))

  const exportCsv = () => {
    const riadky: (string | number)[][] = [
      ['Typ', 'Dátum', 'Byt', 'Kategória', 'Popis', 'Suma (€)'],
    ]
    for (const pl of db.platby.filter((x) => x.predpisId && x.datum.startsWith(String(rok)))) {
      const pr = db.predpisy.find((x) => x.id === pl.predpisId)
      riadky.push([
        'Príjem',
        pl.datum,
        db.byty.find((b) => b.id === pr?.bytId)?.nazov ?? '',
        'Nájom a zálohy',
        `VS ${pl.vs} ${pl.protistrana}`,
        pl.suma,
      ])
    }
    for (const v of db.vydavky.filter((x) => x.datum.startsWith(String(rok))))
      riadky.push([
        'Výdavok',
        v.datum,
        db.byty.find((b) => b.id === v.bytId)?.nazov ?? '',
        NAZVY_KATEGORII[v.kategoria],
        v.popis,
        v.suma,
      ])
    stiahniSubor(`najomko-prehlad-${rok}.csv`, naCsv(riadky), 'text/csv')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-40">
          <Vyber label="Rok" value={String(rok)} onChange={(e) => setRok(Number(e.target.value))}>
            {[rokTeraz, rokTeraz - 1, rokTeraz - 2].map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Vyber>
        </div>
        <Tlacidlo varianta="secondary" ikona={<Download size={18} />} onClick={exportCsv}>
          Export CSV pre účtovníka
        </Tlacidlo>
      </div>
      <Upozornenie>
        Orientačný prehľad, nie daňové priznanie. Pravidlá (oslobodená suma, uplatnenie výdavkov) sú
        predpoklad na overenie s daňovým poradcom.
      </Upozornenie>
      <TlacovyDokument nadpis={`Príjmy a výdavky z prenájmu za rok ${rok}`} vzor={false}>
        <p className="mb-3">Prenajímateľ: {db.prenajimatel.meno}</p>
        <table className="w-full text-base">
          <caption className="sr-only">Daňový prehľad</caption>
          <tbody>
            {[
              ['Prijaté platby (nájom a zálohy)', d.prijmy],
              [`Oslobodená suma (overiť)`, -d.oslobodene],
              ['Zdaniteľné príjmy', d.zdanitelnePrijmy],
              ['Výdavky spolu', d.vydavky],
              ['Uplatniteľné výdavky (pomerne)', -d.uplatnitelneVydavky],
            ].map(([k, v]) => (
              <tr key={k as string} className="border-b border-[#ddd]">
                <td className="py-1.5">{k}</td>
                <td className="num py-1.5 text-right">{eur(v as number)}</td>
              </tr>
            ))}
            <tr className="text-base font-bold">
              <td className="py-2">Orientačný základ dane</td>
              <td className="num py-2 text-right">{eur(d.zakladDane)}</td>
            </tr>
          </tbody>
        </table>
        <h3 className="mt-5 mb-1 font-bold">Výdavky podľa kategórií</h3>
        <table className="w-full text-base">
          <tbody>
            {Object.entries(d.vydavkyPodlaKategorii).map(([k, v]) => (
              <tr key={k} className="border-b border-[#ddd]">
                <td className="py-1">{NAZVY_KATEGORII[k as KategoriaVydavku]}</td>
                <td className="num py-1 text-right">{eur(v ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3 className="mt-5 mb-1 font-bold">Podľa bytov</h3>
        <table className="w-full text-base">
          <thead>
            <tr className="text-left">
              <th className="py-1">Byt</th>
              <th className="py-1 text-right">Príjmy</th>
              <th className="py-1 text-right">Výdavky</th>
            </tr>
          </thead>
          <tbody>
            {poBytoch.map((x) => (
              <tr key={x.byt.id} className="border-b border-[#ddd]">
                <td className="py-1">{x.byt.nazov}</td>
                <td className="num py-1 text-right">{eur(x.prijmy)}</td>
                <td className="num py-1 text-right">{eur(x.vydavky)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="mt-5 list-disc space-y-1 pl-5 text-sm">
          {PRAVNE.dane.poznamky.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </TlacovyDokument>
    </div>
  )
}

function Grafy() {
  const db = useDb((s) => s.db)
  const den = useMemo(() => dnes(), [])
  const [tabulka, setTabulka] = useState(false)
  const data = useMemo(() => {
    const out = []
    for (let i = 11; i >= 0; i--) {
      const m = posunMesiac(mesiacZ(den), -i)
      const p = prijmy(db, `${m}-01`, `${m}-31`)
      const v = db.vydavky.filter((x) => x.datum.startsWith(m)).reduce((s, x) => s + x.suma, 0)
      out.push({ mesiac: mesiacKratko(m), m, Príjmy: Math.round(p), Výdavky: Math.round(v) })
    }
    return out
  }, [db, den])
  const od = `${posunMesiac(mesiacZ(den), -11)}-01`
  const vynosy = db.byty.map((b) => {
    const p = prijmy(db, od, den, b.id)
    const v = db.vydavky
      .filter((x) => x.bytId === b.id && x.datum >= od)
      .reduce((s, x) => s + x.suma, 0)
    return { byt: b, cisty: p - v, vynos: vynosBytu(p - v, b.cenaKupy) }
  })

  return (
    <div className="space-y-6">
      <Sekcia
        nadpis="Príjmy a výdavky za 12 mesiacov"
        akcia={
          <Tlacidlo velkost="sm" varianta="ghost" onClick={() => setTabulka(!tabulka)}>
            {tabulka ? 'Zobraziť graf' : 'Zobraziť tabuľku'}
          </Tlacidlo>
        }
      >
        <Karta className="p-3 sm:p-4">
          {tabulka ? (
            <table className="w-full text-base">
              <caption className="sr-only">Príjmy a výdavky po mesiacoch</caption>
              <thead>
                <tr className="text-left">
                  <th className="py-1">Mesiac</th>
                  <th className="py-1 text-right">Príjmy</th>
                  <th className="py-1 text-right">Výdavky</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => (
                  <tr key={r.m} className="border-t border-line">
                    <td className="py-1">{mesiac(r.m)}</td>
                    <td className="num py-1 text-right">{eur(r.Príjmy, 0)}</td>
                    <td className="num py-1 text-right">{eur(r.Výdavky, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div
              className="h-72"
              role="img"
              aria-label="Stĺpcový graf príjmov a výdavkov za posledných 12 mesiacov. Tabuľku zobrazíte tlačidlom vyššie."
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--line)" />
                  <XAxis
                    dataKey="mesiac"
                    tick={{ fill: 'var(--muted)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    tick={{ fill: 'var(--muted)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                    tickFormatter={(v: number) => `${v} €`}
                  />
                  <Tooltip
                    formatter={(v) => eur(Number(v), 0)}
                    contentStyle={{
                      background: 'var(--surface)',
                      border: '1px solid var(--line)',
                      borderRadius: 12,
                      color: 'var(--ink)',
                    }}
                    cursor={{ fill: 'var(--surface-2)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 14 }} />
                  <Bar dataKey="Príjmy" fill="var(--ok)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Výdavky" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Karta>
      </Sekcia>
      <Sekcia nadpis="Výnos bytov (posledných 12 mesiacov)">
        <ul className="grid gap-3 md:grid-cols-3">
          {vynosy.map((x) => (
            <li key={x.byt.id}>
              <Karta className="p-4">
                <p className="font-bold">{x.byt.nazov}</p>
                <p className="num mt-2 text-2xl font-extrabold">
                  {x.byt.cenaKupy ? percento(x.vynos) : '—'}
                </p>
                <p className="text-sm text-muted">
                  Čistý príjem {eur(x.cisty, 0)} / cena bytu{' '}
                  {x.byt.cenaKupy ? eur(x.byt.cenaKupy, 0) : 'nezadaná'}
                </p>
              </Karta>
            </li>
          ))}
        </ul>
      </Sekcia>
    </div>
  )
}
