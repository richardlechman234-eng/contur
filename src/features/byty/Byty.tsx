import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Plus } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { najomnikBytu, stavBytu, zalohySpolu } from '../../data/selektory'
import { dnes } from '../../domain/datumy'
import { eur, cislo } from '../../domain/format'
import { noveId } from '../../domain/id'
import { PLANY } from '../../config/ceny'
import { Hlavicka, Karta } from '../../components/ui/Karta'
import { Stitok } from '../../components/ui/Stitok'
import { Tlacidlo } from '../../components/ui/Button'
import { Prazdne, Upozornenie } from '../../components/ui/Stavy'
import { Dialog } from '../../components/ui/Dialog'
import { Pole } from '../../components/ui/Pole'

export default function Byty() {
  const db = useDb((s) => s.db)
  const den = useMemo(() => dnes(), [])
  const [novy, setNovy] = useState(false)
  const plan = PLANY.find((p) => p.id === db.prenajimatel.plan)!

  return (
    <div>
      <Hlavicka
        nadpis="Byty"
        popis={`Vaše byty, nájomníci a merače. Máte ${db.byty.length} z ${plan.maxBytov} bytov v pláne ${plan.nazov}.`}
        akcie={
          <Tlacidlo ikona={<Plus size={18} />} onClick={() => setNovy(true)}>
            Pridať byt
          </Tlacidlo>
        }
      />
      {db.byty.length === 0 ? (
        <Prazdne
          nadpis="Zatiaľ nemáte žiadny byt"
          text="Pridajte prvý byt. Potom k nemu pripravíte inzerát, zmluvu aj platby."
          akcia={<Tlacidlo onClick={() => setNovy(true)}>Pridať byt</Tlacidlo>}
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {db.byty.map((b) => {
            const stav = stavBytu(db, b, den)
            const n = najomnikBytu(db, b.id)
            return (
              <li key={b.id}>
                <Link to={`/app/byty/${b.id}`} className="group block h-full">
                  <Karta className="flex h-full flex-col p-4 transition-colors group-hover:border-line-strong hover:bg-surface-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-bold">{b.nazov}</h2>
                        <p className="text-base text-muted">
                          {b.adresa}, {b.mesto}
                        </p>
                      </div>
                      <ChevronRight className="mt-1 shrink-0 text-muted" size={20} aria-hidden />
                    </div>
                    <div className="mt-3">
                      <Stitok
                        ton={
                          stav.typ === 'obsadeny'
                            ? 'ok'
                            : stav.typ === 'inzerat'
                              ? 'accent'
                              : 'warn'
                        }
                      >
                        {stav.text}
                      </Stitok>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-base">
                      <div>
                        <dt className="text-sm text-muted">Nájomník</dt>
                        <dd className="font-medium">{n?.meno ?? '—'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted">Nájom + zálohy</dt>
                        <dd className="num font-semibold">
                          {eur(b.najom, 0)} + {eur(zalohySpolu(b.zalohy), 0)}
                        </dd>
                      </div>
                    </dl>
                  </Karta>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
      {novy && <NovyByt zavri={() => setNovy(false)} limit={plan.maxBytov} />}
    </div>
  )
}

function NovyByt({ zavri, limit }: { zavri: () => void; limit: number }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [f, setF] = useState({
    nazov: '',
    adresa: '',
    mesto: '',
    vymera: '',
    izby: '2',
    poschodie: '1',
    najom: '',
    sluzby: '',
    elektrina: '',
  })
  const [chyby, setChyby] = useState<Record<string, string>>({})
  const nad = db.byty.length >= limit
  const u = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [k]: e.target.value })

  const uloz = () => {
    const ch: Record<string, string> = {}
    if (!f.nazov.trim()) ch.nazov = 'Zadajte názov, napr. „2-izbový byt, Ružinov“.'
    if (!f.adresa.trim()) ch.adresa = 'Zadajte ulicu a číslo.'
    if (!f.mesto.trim()) ch.mesto = 'Zadajte mesto alebo mestskú časť.'
    if (!(cislo(f.najom) > 0)) ch.najom = 'Zadajte mesačný nájom v eurách.'
    setChyby(ch)
    if (Object.keys(ch).length) return
    const cisloBytu = String(Math.max(0, ...db.byty.map((b) => Number(b.cislo))) + 1).padStart(3, '0')
    zmen(
      (d) => {
        d.byty.push({
          id: noveId('b-'),
          nehnutelnostId: '',
          cislo: cisloBytu,
          nazov: f.nazov.trim(),
          adresa: f.adresa.trim(),
          mesto: f.mesto.trim(),
          vymera: cislo(f.vymera) || 0,
          izby: cislo(f.izby) || 1,
          poschodie: cislo(f.poschodie) || 0,
          energetickaTrieda: '',
          cenaKupy: 0,
          najom: cislo(f.najom),
          zalohy: { sluzby: cislo(f.sluzby) || 0, elektrina: cislo(f.elektrina) || 0 },
          volnyOd: dnes(),
          inventar: [],
          fotky: [],
        })
      },
      { aktivita: `Pridal byt „${f.nazov.trim()}“`, toast: 'Byt je pridaný.' },
    )
    zavri()
  }

  return (
    <Dialog
      otvoreny
      zatvor={zavri}
      nadpis="Pridať byt"
      paticka={
        <>
          <Tlacidlo varianta="secondary" onClick={zavri}>
            Zrušiť
          </Tlacidlo>
          <Tlacidlo onClick={uloz} disabled={nad}>
            Uložiť byt
          </Tlacidlo>
        </>
      }
    >
      {nad ? (
        <Upozornenie>
          Váš plán umožňuje {limit} bytov. Vyšší plán nájdete v Nastaveniach → Plán.
        </Upozornenie>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            uloz()
          }}
        >
          <Pole
            label="Názov"
            required
            value={f.nazov}
            onChange={u('nazov')}
            chyba={chyby.nazov}
            placeholder="2-izbový byt, Ružinov"
          />
          <Pole
            label="Ulica a číslo"
            required
            value={f.adresa}
            onChange={u('adresa')}
            chyba={chyby.adresa}
            autoComplete="street-address"
          />
          <Pole
            label="Mesto / mestská časť"
            required
            value={f.mesto}
            onChange={u('mesto')}
            chyba={chyby.mesto}
          />
          <div className="grid grid-cols-3 gap-3">
            <Pole label="Výmera m²" inputMode="decimal" value={f.vymera} onChange={u('vymera')} />
            <Pole label="Izby" inputMode="numeric" value={f.izby} onChange={u('izby')} />
            <Pole
              label="Poschodie"
              inputMode="numeric"
              value={f.poschodie}
              onChange={u('poschodie')}
            />
          </div>
          <Pole
            label="Nájom mesačne (€)"
            required
            inputMode="decimal"
            value={f.najom}
            onChange={u('najom')}
            chyba={chyby.najom}
          />
          <div className="grid grid-cols-2 gap-3">
            <Pole
              label="Záloha služby (€)"
              inputMode="decimal"
              value={f.sluzby}
              onChange={u('sluzby')}
            />
            <Pole
              label="Záloha elektrina (€)"
              inputMode="decimal"
              value={f.elektrina}
              onChange={u('elektrina')}
            />
          </div>
          <button type="submit" className="hidden" />
        </form>
      )}
    </Dialog>
  )
}

