import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FileText, Plus, Megaphone } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { aktivnaZmluva, najomnikBytu, stavBytu, zalohySpolu } from '../../data/selektory'
import { dnes } from '../../domain/datumy'
import { eur, datum, cislo } from '../../domain/format'
import { noveId } from '../../domain/id'
import {
  NAZVY_MERACOV,
  JEDNOTKY_MERACOV,
  NAZVY_ZALOH,
  type TypZalohy,
  type Merac,
} from '../../domain/typy'
import { Hlavicka, Karta, Sekcia, Udaj } from '../../components/ui/Karta'
import { Stitok } from '../../components/ui/Stitok'
import { Tlacidlo, TlacidloOdkaz } from '../../components/ui/Button'
import { Prazdne } from '../../components/ui/Stavy'
import { Dialog } from '../../components/ui/Dialog'
import { Pole } from '../../components/ui/Pole'
import { FotkaZastupna } from '../../components/FotkaZastupna'

export default function BytDetail() {
  const { id } = useParams()
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const den = useMemo(() => dnes(), [])
  const [odpocetPre, setOdpocetPre] = useState<Merac | null>(null)
  const [novaPolozka, setNovaPolozka] = useState(false)
  const [rozbalene, setRozbalene] = useState<string[]>([])
  const byt = db.byty.find((b) => b.id === id)

  if (!byt)
    return (
      <Prazdne
        nadpis="Byt sa nenašiel"
        text="Možno bol vymazaný alebo ste obnovili demo dáta."
        akcia={<TlacidloOdkaz to="/app/byty">Späť na byty</TlacidloOdkaz>}
      />
    )

  const stav = stavBytu(db, byt, den)
  const n = najomnikBytu(db, byt.id)
  const zmluva = aktivnaZmluva(db, byt.id)
  const merace = db.merace.filter((m) => m.bytId === byt.id)
  const dokumenty = db.dokumenty
    .filter((d) => d.bytId === byt.id)
    .sort((a, b) => b.vytvorene.localeCompare(a.vytvorene))
  const historia = db.najomnici
    .filter((x) => x.bytId === byt.id)
    .sort((a, b) => b.od.localeCompare(a.od))

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/app/byty"
          className="mb-2 inline-flex min-h-11 items-center gap-1 text-base font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft size={18} aria-hidden /> Byty
        </Link>
        <Hlavicka
          nadpis={byt.nazov}
          popis={
            <>
              {byt.adresa}, {byt.mesto}{' '}
              <Stitok
                className="ml-1 align-middle"
                ton={stav.typ === 'obsadeny' ? 'ok' : stav.typ === 'inzerat' ? 'accent' : 'warn'}
              >
                {stav.text}
              </Stitok>
            </>
          }
          akcie={
            stav.typ !== 'obsadeny' ? (
              <TlacidloOdkaz to={`/app/inzerat?byt=${byt.id}`} ikona={<Megaphone size={18} />}>
                {byt.inzerat ? 'Upraviť inzerát' : 'Vytvoriť inzerát'}
              </TlacidloOdkaz>
            ) : undefined
          }
        />
      </div>

      {byt.fotky.length > 0 && (
        <ul
          className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0"
          aria-label="Fotky bytu"
        >
          {byt.fotky.map((f) => (
            <li key={f} className="w-56 shrink-0 snap-start sm:w-auto">
              <FotkaZastupna popis={f} />
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Sekcia nadpis="Údaje o byte">
          <Karta className="p-4">
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Udaj nazov="Výmera" hodnota={<span className="num">{byt.vymera} m²</span>} />
              <Udaj nazov="Izby" hodnota={byt.izby} />
              <Udaj nazov="Poschodie" hodnota={byt.poschodie} />
              <Udaj nazov="Energetická trieda" hodnota={byt.energetickaTrieda || '—'} />
              <Udaj
                nazov="Kúpna cena"
                hodnota={<span className="num">{byt.cenaKupy ? eur(byt.cenaKupy, 0) : '—'}</span>}
              />
              <Udaj nazov="Číslo pre VS" hodnota={<span className="num">{byt.cislo}</span>} />
            </dl>
          </Karta>
        </Sekcia>

        <Sekcia nadpis="Nájom a nájomník">
          <Karta className="space-y-4 p-4">
            <dl className="space-y-1.5 text-base">
              <div className="flex justify-between">
                <dt>Nájomné</dt>
                <dd className="num font-semibold">{eur(zmluva?.najom ?? byt.najom)}</dd>
              </div>
              {(Object.entries(zmluva?.zalohy ?? byt.zalohy) as [TypZalohy, number][]).map(
                ([t, s]) => (
                  <div key={t} className="flex justify-between text-muted">
                    <dt>Záloha – {NAZVY_ZALOH[t]}</dt>
                    <dd className="num">{eur(s)}</dd>
                  </div>
                ),
              )}
              <div className="flex justify-between border-t border-line pt-1.5 font-bold">
                <dt>Spolu mesačne</dt>
                <dd className="num">
                  {eur((zmluva?.najom ?? byt.najom) + zalohySpolu(zmluva?.zalohy ?? byt.zalohy))}
                </dd>
              </div>
            </dl>
            {n ? (
              <div className="rounded-[12px] bg-surface-2 p-3">
                <p className="font-semibold">{n.meno}</p>
                <p className="text-sm text-muted">
                  {n.telefon} · {n.email}
                </p>
                <p className="mt-1 text-sm">
                  Nájom od {datum(n.od)}
                  {n.do ? ` do ${datum(n.do)}` : ', na dobu neurčitú'}
                </p>
                {zmluva && (
                  <Link
                    className="mt-2 inline-flex min-h-11 items-center text-base font-semibold text-accent-ink underline underline-offset-4"
                    to={`/app/zmluvy/${zmluva.id}`}
                  >
                    Otvoriť zmluvu
                  </Link>
                )}
              </div>
            ) : (
              <p className="text-muted">
                Byt je voľný. Záujemcov a prihlášky nájdete v sekcii Záujemcovia.
              </p>
            )}
          </Karta>
        </Sekcia>
      </div>

      <Sekcia nadpis="Merače">
        {merace.length === 0 ? (
          <Prazdne nadpis="Žiadne merače" text="Merače pridáte pri preberacom protokole." />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {merace.map((m) => {
              const odpocty = db.odpocty
                .filter((o) => o.meracId === m.id)
                .sort((a, b) => b.datum.localeCompare(a.datum))
              return (
                <li key={m.id}>
                  <Karta className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold">{NAZVY_MERACOV[m.typ]}</h3>
                        <p className="text-sm text-muted">Č. {m.cislo}</p>
                      </div>
                      <Tlacidlo
                        velkost="sm"
                        varianta="secondary"
                        ikona={<Plus size={16} />}
                        onClick={() => setOdpocetPre(m)}
                      >
                        Odpočet
                      </Tlacidlo>
                    </div>
                    {odpocty.length === 0 ? (
                      <p className="mt-3 text-sm text-muted">Zatiaľ bez odpočtu.</p>
                    ) : (
                      <table className="mt-3 w-full text-base">
                        <caption className="sr-only">
                          História odpočtov – {NAZVY_MERACOV[m.typ]}
                        </caption>
                        <thead className="sr-only">
                          <tr>
                            <th>Dátum</th>
                            <th>Stav</th>
                            <th>Zadal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {odpocty.slice(0, rozbalene.includes(m.id) ? undefined : 2).map((o) => (
                            <tr key={o.id} className="border-t border-line">
                              <td className="num py-1.5">{datum(o.datum)}</td>
                              <td className="num py-1.5 text-right font-semibold">
                                {o.stav.toLocaleString('sk-SK')} {JEDNOTKY_MERACOV[m.typ]}
                              </td>
                              <td className="py-1.5 pl-2 text-right text-sm text-muted">
                                {o.zadal === 'najomnik' ? 'nájomník' : 'vy'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                    {odpocty.length > 2 && (
                      <button type="button" className="mt-1 inline-flex min-h-11 items-center text-base font-semibold text-accent-ink" aria-expanded={rozbalene.includes(m.id)} onClick={() => setRozbalene((r) => (r.includes(m.id) ? r.filter((x) => x !== m.id) : [...r, m.id]))}>
                        {rozbalene.includes(m.id) ? 'Zobraziť menej' : `Zobraziť všetky (${odpocty.length})`}
                      </button>
                    )}
                  </Karta>
                </li>
              )
            })}
          </ul>
        )}
      </Sekcia>

      <div className="grid gap-6 lg:grid-cols-2">
        <Sekcia
          nadpis="Inventár"
          akcia={
            <Tlacidlo
              velkost="sm"
              varianta="ghost"
              ikona={<Plus size={16} />}
              onClick={() => setNovaPolozka(true)}
            >
              Pridať
            </Tlacidlo>
          }
        >
          {byt.inventar.length === 0 ? (
            <Prazdne
              nadpis="Inventár je prázdny"
              text="Zapíšte vybavenie, ktoré odovzdávate s bytom."
            />
          ) : (
            <Karta>
              <ul className="divide-y divide-line">
                {byt.inventar.map((p, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span>
                      {p.nazov}
                      {p.pocet > 1 && <span className="num text-muted"> × {p.pocet}</span>}
                    </span>
                    <span className="text-sm text-muted">{p.stav}</span>
                  </li>
                ))}
              </ul>
            </Karta>
          )}
        </Sekcia>

        <Sekcia nadpis="Dokumenty">
          {dokumenty.length === 0 ? (
            <Prazdne
              nadpis="Žiadne dokumenty"
              text="Zmluvy a protokoly sa sem uložia automaticky."
            />
          ) : (
            <Karta>
              <ul className="divide-y divide-line">
                {dokumenty.map((d) => (
                  <li key={d.id}>
                    <Link
                      to={`/app/dokumenty/${d.id}`}
                      className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-surface-2"
                    >
                      <FileText size={20} aria-hidden className="shrink-0 text-muted" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{d.nazov}</span>
                        <span className="text-sm text-muted">{datum(d.vytvorene)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Karta>
          )}
        </Sekcia>
      </div>

      <Sekcia nadpis="História nájomníkov">
        {historia.length === 0 ? (
          <p className="text-muted">Byt zatiaľ nemal nájomníka.</p>
        ) : (
          <Karta>
            <ul className="divide-y divide-line">
              {historia.map((h) => (
                <li
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                >
                  <span className="font-medium">{h.meno}</span>
                  <span className="num text-base text-muted">
                    {datum(h.od)} – {h.do ? datum(h.do) : 'doteraz'}{' '}
                    {h.aktivny && (
                      <Stitok ton="ok" className="ml-1">
                        aktuálny
                      </Stitok>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Karta>
        )}
      </Sekcia>

      {odpocetPre && <OdpocetDialog merac={odpocetPre} zavri={() => setOdpocetPre(null)} />}
      {novaPolozka && (
        <PolozkaDialog
          zavri={() => setNovaPolozka(false)}
          uloz={(p) =>
            zmen(
              (d) => {
                d.byty.find((b) => b.id === byt.id)!.inventar.push(p)
              },
              { toast: 'Položka je pridaná do inventára.' },
            )
          }
        />
      )}
    </div>
  )
}

export function OdpocetDialog({
  merac,
  zavri,
  kto = 'prenajimatel',
}: {
  merac: Merac
  zavri: () => void
  kto?: 'prenajimatel' | 'najomnik'
}) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const posledny = db.odpocty
    .filter((o) => o.meracId === merac.id)
    .sort((a, b) => b.datum.localeCompare(a.datum))[0]
  const [stav, setStav] = useState('')
  const [d, setD] = useState(dnes())
  const [chyba, setChyba] = useState('')
  const uloz = () => {
    const h = cislo(stav)
    if (Number.isNaN(h) || h < 0) return setChyba('Zadajte stav merača ako číslo.')
    if (posledny && h < posledny.stav)
      return setChyba(
        `Stav je nižší ako posledný odpočet (${posledny.stav.toLocaleString('sk-SK')}). Skontrolujte číslo.`,
      )
    zmen(
      (x) => {
        x.odpocty.push({ id: noveId('o-'), meracId: merac.id, datum: d, stav: h, zadal: kto })
      },
      {
        aktivita: `Zapísal odpočet: ${NAZVY_MERACOV[merac.typ]} ${h}`,
        kto: kto === 'najomnik' ? 'Nájomník' : undefined,
        toast: 'Odpočet je uložený.',
      },
    )
    zavri()
  }
  return (
    <Dialog
      otvoreny
      zatvor={zavri}
      nadpis={`Odpočet: ${NAZVY_MERACOV[merac.typ]}`}
      paticka={
        <>
          <Tlacidlo varianta="secondary" onClick={zavri}>
            Zrušiť
          </Tlacidlo>
          <Tlacidlo onClick={uloz}>Uložiť odpočet</Tlacidlo>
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
          label={`Stav (${JEDNOTKY_MERACOV[merac.typ]})`}
          inputMode="decimal"
          value={stav}
          onChange={(e) => {
            setStav(e.target.value)
            setChyba('')
          }}
          chyba={chyba}
          napoveda={
            posledny
              ? `Posledný: ${posledny.stav.toLocaleString('sk-SK')} (${datum(posledny.datum)})`
              : undefined
          }
          autoFocus
        />
        <Pole
          label="Dátum"
          type="date"
          value={d}
          max={dnes()}
          onChange={(e) => setD(e.target.value)}
        />
      </form>
      <p className="mt-3 text-sm text-muted">
      </p>
    </Dialog>
  )
}

function PolozkaDialog({
  zavri,
  uloz,
}: {
  zavri: () => void
  uloz: (p: { nazov: string; pocet: number; stav: string }) => void
}) {
  const [nazov, setNazov] = useState('')
  const [pocet, setPocet] = useState('1')
  const [stav, setStav] = useState('dobrý')
  const [chyba, setChyba] = useState('')
  const ok = () => {
    if (!nazov.trim()) return setChyba('Zadajte názov položky.')
    uloz({ nazov: nazov.trim(), pocet: Math.max(1, cislo(pocet) || 1), stav })
    zavri()
  }
  return (
    <Dialog
      otvoreny
      zatvor={zavri}
      nadpis="Pridať do inventára"
      paticka={
        <>
          <Tlacidlo varianta="secondary" onClick={zavri}>
            Zrušiť
          </Tlacidlo>
          <Tlacidlo onClick={ok}>Pridať</Tlacidlo>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          ok()
        }}
      >
        <Pole
          label="Položka"
          value={nazov}
          onChange={(e) => {
            setNazov(e.target.value)
            setChyba('')
          }}
          chyba={chyba}
          autoFocus
        />
        <div className="grid grid-cols-2 gap-3">
          <Pole
            label="Počet"
            inputMode="numeric"
            value={pocet}
            onChange={(e) => setPocet(e.target.value)}
          />
          <Pole label="Stav" value={stav} onChange={(e) => setStav(e.target.value)} />
        </div>
      </form>
    </Dialog>
  )
}
