import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Hammer } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { datum, datumCas, eur, cislo } from '../../domain/format'
import { noveId } from '../../domain/id'
import { dnes } from '../../domain/datumy'
import { NAZVY_STAVOV_PORUCHY, type Porucha, type StavPoruchy } from '../../domain/typy'
import { Hlavicka, Karta } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Zalozky } from '../../components/ui/Zalozky'
import { Stitok } from '../../components/ui/Stitok'
import { Dialog } from '../../components/ui/Dialog'
import { Pole, Vyber } from '../../components/ui/Pole'
import { Prazdne } from '../../components/ui/Stavy'

type Filter = 'otvorene' | 'hotovo' | 'vsetky'
const NALIEHAVOST = { nizka: 'Môže počkať', stredna: 'Do pár dní', vysoka: 'Naliehavé' }

export default function Udrzba() {
  const db = useDb((s) => s.db)
  const [filter, setFilter] = useState<Filter>('otvorene')
  const [detail, setDetail] = useState<string | null>(null)
  const vsetky = [...db.poruchy].sort((a, b) => b.vytvorene.localeCompare(a.vytvorene))
  const zoznam = vsetky.filter((p) => (filter === 'vsetky' ? true : filter === 'hotovo' ? p.stav === 'hotovo' : p.stav !== 'hotovo'))
  const vybrana = db.poruchy.find((p) => p.id === detail)

  return (
    <div className="space-y-5">
      <Hlavicka nadpis="Údržba" popis="Poruchy, ktoré nahlásili nájomníci." akcie={<Link to="/app/remeselnici" className="inline-flex min-h-11 items-center gap-2 rounded-[12px] border border-line-strong bg-surface px-4 font-semibold hover:bg-surface-2"><Hammer size={18} aria-hidden /> Remeselníci</Link>} />
      <Zalozky label="Filter porúch" hodnota={filter} zmen={setFilter} moznosti={[{ id: 'otvorene', nazov: 'Otvorené', pocet: vsetky.filter((p) => p.stav !== 'hotovo').length }, { id: 'hotovo', nazov: 'Hotové' }, { id: 'vsetky', nazov: 'Všetky' }]} />
      {zoznam.length === 0 ? (
        <Prazdne nadpis={filter === 'otvorene' ? 'Žiadne otvorené poruchy' : 'Žiadne poruchy'} text="Nájomníci hlásia poruchy vo svojom portáli. Uvidíte ich tu aj na Domove." />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {zoznam.map((p) => {
            const byt = db.byty.find((b) => b.id === p.bytId)
            const r = db.remeselnici.find((x) => x.id === p.remeselnikId)
            return (
              <li key={p.id}>
                <button type="button" className="block h-full w-full text-left" onClick={() => setDetail(p.id)}>
                  <Karta className="h-full space-y-2 p-4 hover:border-line-strong hover:bg-surface-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div><p className="font-bold">{p.kategoria}</p><p className="text-sm text-muted">{byt?.nazov}</p></div>
                      <StitokStavu stav={p.stav} />
                    </div>
                    <p className="line-clamp-2 text-base">{p.popis}</p>
                    <p className="text-sm text-muted">{datum(p.vytvorene)} · {NALIEHAVOST[p.naliehavost]}{r ? ` · ${r.meno}` : ''}{p.cena ? ` · ${eur(p.cena)}` : ''}</p>
                  </Karta>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {vybrana && <DetailPoruchy porucha={vybrana} zavri={() => setDetail(null)} />}
    </div>
  )
}

function StitokStavu({ stav }: { stav: StavPoruchy }) {
  return <Stitok ton={stav === 'hotovo' ? 'ok' : stav === 'nova' ? 'accent' : 'warn'}>{NAZVY_STAVOV_PORUCHY[stav]}</Stitok>
}

function DetailPoruchy({ porucha: p, zavri }: { porucha: Porucha; zavri: () => void }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [stav, setStav] = useState<StavPoruchy>(p.stav)
  const [rem, setRem] = useState(p.remeselnikId ?? '')
  const [cena, setCena] = useState(p.cena ? String(p.cena).replace('.', ',') : '')
  const [chyba, setChyba] = useState('')
  const byt = db.byty.find((b) => b.id === p.bytId)
  const najomnik = db.najomnici.find((n) => n.bytId === p.bytId && n.aktivny)
  const r = db.remeselnici.find((x) => x.id === rem)

  const uloz = () => {
    const c = cena.trim() ? cislo(cena) : undefined
    if (c !== undefined && (Number.isNaN(c) || c < 0)) return setChyba('Cenu zadajte ako číslo.')
    zmen(
      (d) => {
        const x = d.poruchy.find((y) => y.id === p.id)!
        x.stav = stav
        x.remeselnikId = rem || undefined
        x.cena = c
        if (c && c > 0) {
          const v = d.vydavky.find((y) => y.id === x.vydavokId)
          if (v) v.suma = c
          else {
            const id = noveId('v-')
            d.vydavky.push({ id, bytId: x.bytId, kategoria: 'opravy', popis: `Oprava: ${x.kategoria.toLowerCase()}${r ? ` (${r.meno})` : ''}`, suma: c, datum: dnes(), poruchaId: x.id })
            x.vydavokId = id
          }
        }
      },
      { aktivita: `Upravil poruchu „${p.kategoria}“: ${NAZVY_STAVOV_PORUCHY[stav]}${c ? `, ${eur(c)}` : ''}`, toast: c && !p.vydavokId ? 'Uložené. Cena je zapísaná aj vo výdavkoch.' : 'Porucha je uložená.' },
    )
    zavri()
  }

  return (
    <Dialog otvoreny zatvor={zavri} nadpis={p.kategoria} paticka={<><Tlacidlo varianta="secondary" onClick={zavri}>Zrušiť</Tlacidlo><Tlacidlo onClick={uloz}>Uložiť</Tlacidlo></>}>
      <div className="space-y-4">
        <div className="space-y-1 text-base">
          <p>{p.popis}</p>
          <p className="text-muted">{byt?.nazov} · nahlásené {datumCas(p.vytvorene)}</p>
          <p className="text-muted">{najomnik ? `${najomnik.meno}, ${najomnik.telefon}` : ''} · doma: {p.kedyDoma}</p>
        </div>
        {p.fotky.length > 0 && (
          <ul className="flex gap-2">{p.fotky.map((f, i) => <li key={i}>{f.startsWith('data:') ? <img src={f} alt={`Fotka poruchy ${i + 1}`} className="size-20 rounded-lg object-cover" /> : <span className="grid size-20 place-items-center rounded-lg bg-surface-2 p-1 text-center text-[13px] text-muted">{f}</span>}</li>)}</ul>
        )}
        <Vyber label="Stav" value={stav} onChange={(e) => setStav(e.target.value as StavPoruchy)}>
          {(Object.keys(NAZVY_STAVOV_PORUCHY) as StavPoruchy[]).map((s) => <option key={s} value={s}>{NAZVY_STAVOV_PORUCHY[s]}</option>)}
        </Vyber>
        <Vyber label="Remeselník" value={rem} onChange={(e) => setRem(e.target.value)}>
          <option value="">Nepriradené</option>
          {db.remeselnici.map((x) => <option key={x.id} value={x.id}>{x.meno} – {x.odbor}</option>)}
        </Vyber>
        {r && <a href={`tel:${r.telefon.replace(/\s/g, '')}`} className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline">Zavolať: {r.telefon}</a>}
        <Pole label="Cena opravy (€)" inputMode="decimal" value={cena} onChange={(e) => { setCena(e.target.value); setChyba('') }} chyba={chyba} napoveda="Cena sa automaticky zapíše do výdavkov (kategória Opravy)." />
      </div>
    </Dialog>
  )
}
