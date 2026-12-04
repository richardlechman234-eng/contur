import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Mail, CalendarPlus, Trash2 } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { dnes, teraz } from '../../domain/datumy'
import { datumCas } from '../../domain/format'
import { noveId } from '../../domain/id'
import type { StavUchadzaca, Uchadzac, ZdrojUchadzaca } from '../../domain/typy'
import { vyplnSablonu } from '../../sablony/spravy'
import { odkazAplikacie, sablona } from '../../data/texty'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Zalozky } from '../../components/ui/Zalozky'
import { Dialog } from '../../components/ui/Dialog'
import { Pole, TextovePole, Vyber } from '../../components/ui/Pole'
import { Prazdne } from '../../components/ui/Stavy'
import { Stitok } from '../../components/ui/Stitok'

export const STAVY: { id: StavUchadzaca; nazov: string }[] = [
  { id: 'novy', nazov: 'Nový' },
  { id: 'obhliadka', nazov: 'Obhliadka dohodnutá' },
  { id: 'prihlaska', nazov: 'Prihláška poslaná' },
  { id: 'zamietnuty', nazov: 'Zamietnutý' },
  { id: 'vybrany', nazov: 'Vybraný' },
]
const ZDROJE: ZdrojUchadzaca[] = ['Nehnuteľnosti.sk', 'Bazoš', 'Facebook', 'Známy', 'Iné']

export default function Zaujemcovia() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [params, setParams] = useSearchParams()
  const bytId =
    params.get('byt') ?? db.byty.find((b) => b.inzerat?.aktivny)?.id ?? db.byty[0]?.id ?? ''
  const [stav, setStav] = useState<StavUchadzaca>('novy')
  const [novy, setNovy] = useState(false)
  const [sprava, setSprava] = useState<Uchadzac | null>(null)
  const [termin, setTermin] = useState('')
  const zoznam = db.uchadzaci.filter((u) => u.bytId === bytId)
  const terminy = db.terminy
    .filter((t) => t.bytId === bytId && t.zaciatok.slice(0, 10) >= dnes())
    .sort((a, b) => a.zaciatok.localeCompare(b.zaciatok))

  const zmenStav = (u: Uchadzac, s: StavUchadzaca) =>
    zmen(
      (d) => {
        const x = d.uchadzaci.find((y) => y.id === u.id)!
        x.stav = s
        x.zamietnutyDna = s === 'zamietnuty' ? dnes() : undefined
      },
      { toast: `${u.meno}: ${STAVY.find((x) => x.id === s)?.nazov}.` },
    )

  const karta = (u: Uchadzac) => {
    const t = db.terminy.find((x) => x.id === u.terminId)
    return (
      <Karta key={u.id} className="space-y-2 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold">{u.meno}</p>
          <Stitok>{u.zdroj}</Stitok>
        </div>
        {u.poznamka && <p className="text-sm text-muted">{u.poznamka}</p>}
        {t && (
          <p className="text-sm">
            Obhliadka: <span className="num font-medium">{datumCas(t.zaciatok)}</span>
          </p>
        )}
        <div className="flex flex-col gap-2 pt-1">
          <label className="sr-only" htmlFor={`stav-${u.id}`}>
            Stav záujemcu {u.meno}
          </label>
          <select
            id={`stav-${u.id}`}
            value={u.stav}
            onChange={(e) => zmenStav(u, e.target.value as StavUchadzaca)}
            className="min-h-11 rounded-[10px] border border-line-strong bg-surface px-2 text-[15px]"
          >
            {STAVY.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nazov}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <Tlacidlo
              velkost="sm"
              varianta="secondary"
              className="flex-1"
              ikona={<Mail size={16} />}
              onClick={() => setSprava(u)}
            >
              Správa
            </Tlacidlo>
            {u.prihlaska && (
              <Link
                to={`/app/prihlasky?byt=${u.bytId}&u=${u.id}`}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[12px] px-3 text-sm font-semibold text-accent-ink hover:bg-surface-2"
              >
                Prihláška
              </Link>
            )}
          </div>
        </div>
      </Karta>
    )
  }

  return (
    <div className="space-y-6">
      <Hlavicka
        nadpis="Záujemcovia"
        popis="Kto sa ozval, kto bol na obhliadke a kto poslal prihlášku."
        akcie={
          <Tlacidlo ikona={<Plus size={18} />} onClick={() => setNovy(true)}>
            Pridať záujemcu
          </Tlacidlo>
        }
      />
      <div className="max-w-md">
        <Vyber
          label="Byt"
          value={bytId}
          onChange={(e) => setParams({ byt: e.target.value }, { replace: true })}
        >
          {db.byty.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nazov}
            </option>
          ))}
        </Vyber>
      </div>

      {zoznam.length === 0 ? (
        <Prazdne
          nadpis="Zatiaľ žiadni záujemcovia"
          text="Keď sa vám niekto ozve z inzerátu, pridajte ho sem. Záujemcovia z verejnej stránky bytu sa pridajú sami."
          akcia={<Tlacidlo onClick={() => setNovy(true)}>Pridať záujemcu</Tlacidlo>}
        />
      ) : (
        <>
          <div className="lg:hidden">
            <Zalozky
              label="Stav záujemcov"
              hodnota={stav}
              zmen={setStav}
              moznosti={STAVY.map((s) => ({
                ...s,
                nazov: s.nazov.split(' ')[0],
                pocet: zoznam.filter((u) => u.stav === s.id).length,
              }))}
            />
            <div className="mt-3 space-y-3">
              {zoznam.filter((u) => u.stav === stav).map(karta)}
              {zoznam.filter((u) => u.stav === stav).length === 0 && (
                <p className="py-6 text-center text-muted">V tomto stave nie je nikto.</p>
              )}
            </div>
          </div>
          <div className="hidden gap-3 lg:grid lg:grid-cols-5">
            {STAVY.map((s) => (
              <section
                key={s.id}
                aria-label={s.nazov}
                className="space-y-3 rounded-card bg-surface-2 p-2.5"
              >
                <h2 className="flex items-center justify-between px-1 text-[15px] font-bold">
                  {s.nazov}
                  <span className="num text-muted">
                    {zoznam.filter((u) => u.stav === s.id).length}
                  </span>
                </h2>
                {zoznam.filter((u) => u.stav === s.id).map(karta)}
              </section>
            ))}
          </div>
        </>
      )}

      <Sekcia nadpis="Voľné termíny obhliadok">
        <Karta className="space-y-3 p-4">
          {terminy.length === 0 && <p className="text-muted">Nemáte vypísané žiadne termíny.</p>}
          <ul className="divide-y divide-line">
            {terminy.map((t) => {
              const u = db.uchadzaci.find((x) => x.id === t.uchadzacId)
              return (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2">
                  <span className="num font-medium">{datumCas(t.zaciatok)}</span>
                  {u ? (
                    <Stitok ton="accent">{u.meno}</Stitok>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Stitok ton="ok">voľný</Stitok>
                      <button
                        type="button"
                        aria-label={`Zmazať termín ${datumCas(t.zaciatok)}`}
                        className="grid size-11 place-items-center rounded-full text-muted hover:bg-surface-2"
                        onClick={() =>
                          zmen(
                            (d) => {
                              d.terminy = d.terminy.filter((x) => x.id !== t.id)
                            },
                            { toast: 'Termín je zmazaný.' },
                          )
                        }
                      >
                        <Trash2 size={18} />
                      </button>
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
          <form
            className="flex flex-col gap-2 sm:flex-row sm:items-end"
            onSubmit={(e) => {
              e.preventDefault()
              if (!termin) return
              zmen(
                (d) => {
                  d.terminy.push({ id: noveId('t-'), bytId, zaciatok: termin })
                },
                { toast: 'Termín je pridaný. Záujemcovia si ho vyberú na verejnej stránke bytu.' },
              )
              setTermin('')
            }}
          >
            <div className="flex-1">
              <Pole
                label="Nový termín"
                type="datetime-local"
                value={termin}
                min={`${dnes()}T00:00`}
                onChange={(e) => setTermin(e.target.value)}
              />
            </div>
            <Tlacidlo
              type="submit"
              varianta="secondary"
              ikona={<CalendarPlus size={18} />}
              disabled={!termin}
            >
              Pridať termín
            </Tlacidlo>
          </form>
        </Karta>
      </Sekcia>

      {novy && <NovyZaujemca bytId={bytId} zavri={() => setNovy(false)} />}
      {sprava && <SpravaZaujemcovi u={sprava} zavri={() => setSprava(null)} />}
    </div>
  )
}

function NovyZaujemca({ bytId, zavri }: { bytId: string; zavri: () => void }) {
  const zmen = useDb((s) => s.zmen)
  const [f, setF] = useState({
    meno: '',
    telefon: '',
    email: '',
    zdroj: 'Nehnuteľnosti.sk' as ZdrojUchadzaca,
    poznamka: '',
  })
  const [chyba, setChyba] = useState('')
  const uloz = () => {
    if (f.meno.trim().length < 3) return setChyba('Zadajte meno.')
    zmen(
      (d) => {
        d.uchadzaci.push({
          id: noveId('u-'),
          bytId,
          ...f,
          meno: f.meno.trim(),
          stav: 'novy',
          vytvorene: teraz(),
        })
      },
      { aktivita: `Pridal záujemcu ${f.meno.trim()}`, toast: 'Záujemca je pridaný.' },
    )
    zavri()
  }
  return (
    <Dialog
      otvoreny
      zatvor={zavri}
      nadpis="Pridať záujemcu"
      paticka={
        <>
          <Tlacidlo varianta="secondary" onClick={zavri}>
            Zrušiť
          </Tlacidlo>
          <Tlacidlo onClick={uloz}>Pridať</Tlacidlo>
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
        <Pole
          label="Meno"
          required
          value={f.meno}
          onChange={(e) => {
            setF({ ...f, meno: e.target.value })
            setChyba('')
          }}
          chyba={chyba}
          autoFocus
        />
        <Pole
          label="Telefón"
          type="tel"
          value={f.telefon}
          onChange={(e) => setF({ ...f, telefon: e.target.value })}
        />
        <Pole
          label="E-mail"
          type="email"
          value={f.email}
          onChange={(e) => setF({ ...f, email: e.target.value })}
        />
        <Vyber
          label="Odkiaľ prišiel"
          value={f.zdroj}
          onChange={(e) => setF({ ...f, zdroj: e.target.value as ZdrojUchadzaca })}
        >
          {ZDROJE.map((z) => (
            <option key={z}>{z}</option>
          ))}
        </Vyber>
        <TextovePole
          label="Poznámka"
          rows={2}
          value={f.poznamka}
          onChange={(e) => setF({ ...f, poznamka: e.target.value })}
        />
      </form>
    </Dialog>
  )
}

function SpravaZaujemcovi({ u, zavri }: { u: Uchadzac; zavri: () => void }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const byt = db.byty.find((b) => b.id === u.bytId)
  const sablony = ['pozvanka-obhliadka', 'pozvanka-prihlaska', 'odmietnutie']
  const [sid, setSid] = useState(u.stav === 'novy' ? 'pozvanka-obhliadka' : 'pozvanka-prihlaska')
  const vypln = useMemo(
    () => (id: string) =>
      vyplnSablonu(sablona(db, id), {
        byt: byt?.nazov ?? '',
        prenajimatel: db.prenajimatel.meno,
        odkaz: odkazAplikacie(
          id === 'pozvanka-prihlaska' ? `/prihlaska/${u.bytId}` : `/byt/${u.bytId}`,
        ),
      }),
    [db, byt, u.bytId],
  )
  const [text, setText] = useState(() => vypln(sid))
  return (
    <Dialog
      otvoreny
      zatvor={zavri}
      nadpis={`Správa: ${u.meno}`}
      paticka={
        <>
          <Tlacidlo varianta="secondary" onClick={zavri}>
            Zrušiť
          </Tlacidlo>
          <Tlacidlo
            onClick={() => {
              zmen(
                (d) => {
                  d.spravy.push({
                    id: noveId('s-'),
                    bytId: u.bytId,
                    vlakno: u.id,
                    od: 'prenajimatel',
                    text,
                    cas: teraz(),
                  })
                  const x = d.uchadzaci.find((y) => y.id === u.id)!
                  if (sid === 'odmietnutie') {
                    x.stav = 'zamietnuty'
                    x.zamietnutyDna = dnes()
                  }
                },
                {
                  aktivita: `Poslal správu záujemcovi ${u.meno}`,
                  toast: 'Správa odoslaná (v deme len zaznamenaná).',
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
        <Vyber
          label="Šablóna"
          value={sid}
          onChange={(e) => {
            setSid(e.target.value)
            setText(vypln(e.target.value))
          }}
        >
          {sablony.map((id) => (
            <option key={id} value={id}>
              {db.sablony.find((s) => s.id === id)?.nazov}
            </option>
          ))}
        </Vyber>
        <TextovePole label="Text" rows={8} value={text} onChange={(e) => setText(e.target.value)} />
        <p className="text-sm text-muted">
          Pôjde na: {u.email || u.telefon || 'kontakt chýba'}. Demo: nič sa neodošle.
        </p>
      </div>
    </Dialog>
  )
}
