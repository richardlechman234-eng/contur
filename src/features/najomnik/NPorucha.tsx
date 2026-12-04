import { useState } from 'react'
import { useNajomnik } from './useNajomnik'
import { useDb } from '../../store/databaza'
import { teraz } from '../../domain/datumy'
import { datum } from '../../domain/format'
import { noveId } from '../../domain/id'
import { NAZVY_STAVOV_PORUCHY, type Porucha } from '../../domain/typy'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Pole, TextovePole, Vyber } from '../../components/ui/Pole'
import { Stitok } from '../../components/ui/Stitok'
import { Prazdne } from '../../components/ui/Stavy'
import { zmensiObrazok } from '../../utils/obrazok'

export const KATEGORIE_PORUCH = ['Voda a kanalizácia', 'Elektrina', 'Kúrenie', 'Spotrebiče', 'Okná a dvere', 'Iné']

export default function NPorucha() {
  const { db, najomnik, byt } = useNajomnik()
  const zmen = useDb((s) => s.zmen)
  const [f, setF] = useState({ kategoria: KATEGORIE_PORUCH[0], popis: '', naliehavost: 'stredna' as Porucha['naliehavost'], kedyDoma: '' })
  const [fotky, setFotky] = useState<string[]>([])
  const [chyby, setChyby] = useState<Record<string, string>>({})
  const moje = db.poruchy.filter((p) => p.bytId === byt?.id).sort((a, b) => b.vytvorene.localeCompare(a.vytvorene))

  const odosli = () => {
    const ch: Record<string, string> = {}
    if (f.popis.trim().length < 10) ch.popis = 'Popíšte poruchu aspoň jednou vetou.'
    if (!f.kedyDoma.trim()) ch.kedyDoma = 'Napíšte, kedy môže prísť remeselník.'
    setChyby(ch)
    if (Object.keys(ch).length || !byt) return
    zmen(
      (d) => { d.poruchy.push({ id: noveId('p-'), bytId: byt.id, kategoria: f.kategoria, popis: f.popis.trim(), fotky, naliehavost: f.naliehavost, kedyDoma: f.kedyDoma.trim(), stav: 'nova', vytvorene: teraz() }) },
      { aktivita: `Nahlásil poruchu „${f.kategoria}“`, kto: `${najomnik?.meno} (nájomník)`, toast: 'Porucha je nahlásená. Prenajímateľ ju uvidí hneď.', vratitelne: false },
    )
    setF({ ...f, popis: '', kedyDoma: '' })
    setFotky([])
  }

  return (
    <div className="space-y-8">
      <Hlavicka nadpis="Nahlásiť poruchu" popis="Popíšte, čo sa pokazilo. Prenajímateľ to uvidí hneď." />
      <Karta className="p-4 sm:p-5">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); odosli() }}>
          <Vyber label="Čoho sa porucha týka" value={f.kategoria} onChange={(e) => setF({ ...f, kategoria: e.target.value })}>
            {KATEGORIE_PORUCH.map((k) => <option key={k}>{k}</option>)}
          </Vyber>
          <TextovePole label="Popis" required rows={4} value={f.popis} onChange={(e) => setF({ ...f, popis: e.target.value })} chyba={chyby.popis} placeholder="Čo sa stalo, odkedy, kde presne…" />
          <fieldset>
            <legend className="mb-1.5 text-base font-semibold">Naliehavosť</legend>
            <div className="grid grid-cols-3 gap-2">
              {([['nizka', 'Môže počkať'], ['stredna', 'Do pár dní'], ['vysoka', 'Hneď']] as const).map(([v, n]) => (
                <label key={v} className={`flex min-h-12 cursor-pointer items-center justify-center rounded-[12px] border text-center text-base font-semibold ${f.naliehavost === v ? 'border-accent bg-accent-soft text-accent-ink' : 'border-line-strong'}`}>
                  <input type="radio" name="naliehavost" value={v} checked={f.naliehavost === v} onChange={() => setF({ ...f, naliehavost: v })} className="sr-only" />
                  {n}
                </label>
              ))}
            </div>
          </fieldset>
          <Pole label="Kedy ste doma" required value={f.kedyDoma} onChange={(e) => setF({ ...f, kedyDoma: e.target.value })} chyba={chyby.kedyDoma} placeholder="Napr. pracovné dni po 16:00" />
          <div>
            <label className="inline-flex min-h-12 cursor-pointer items-center rounded-[12px] border border-line-strong px-4 font-semibold hover:bg-surface-2">
              Pridať fotky ({fotky.length}/3)
              <input type="file" accept="image/*" capture="environment" multiple className="sr-only" onChange={async (e) => { try { const n = await Promise.all(Array.from(e.target.files ?? []).slice(0, 3).map((x) => zmensiObrazok(x, 480, 0.6))); setFotky((p) => [...p, ...n].slice(0, 3)) } catch (err) { setChyby({ fotky: (err as Error).message }) } }} />
            </label>
            {chyby.fotky && <p role="alert" className="mt-1 text-sm text-err-ink">{chyby.fotky}</p>}
            {fotky.length > 0 && <div className="mt-2 flex gap-2">{fotky.map((src, i) => <img key={i} src={src} alt={`Fotka ${i + 1}`} className="size-16 rounded-lg object-cover" />)}</div>}
          </div>
          <Tlacidlo type="submit" plnaSirka velkost="lg">Odoslať prenajímateľovi</Tlacidlo>
        </form>
      </Karta>

      <Sekcia nadpis="Moje nahlásené poruchy">
        {moje.length === 0 ? <Prazdne nadpis="Žiadne poruchy" text="Dúfame, že to tak zostane." /> : (
          <ul className="space-y-3">
            {moje.map((p) => (
              <li key={p.id}><Karta className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{p.kategoria}</p><Stitok ton={p.stav === 'hotovo' ? 'ok' : p.stav === 'nova' ? 'accent' : 'warn'}>{NAZVY_STAVOV_PORUCHY[p.stav]}</Stitok></div>
                <p className="mt-1 text-base">{p.popis}</p>
                <p className="mt-1 text-sm text-muted">Nahlásené {datum(p.vytvorene)}{p.remeselnikId ? ` · rieši ${db.remeselnici.find((r) => r.id === p.remeselnikId)?.meno}` : ''}</p>
              </Karta></li>
            ))}
          </ul>
        )}
      </Sekcia>
    </div>
  )
}
