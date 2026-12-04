import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Download } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { teraz } from '../../domain/datumy'
import { datumCas } from '../../domain/format'
import { noveId } from '../../domain/id'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { TextovePole } from '../../components/ui/Pole'
import { stiahniSubor } from '../../utils/obrazok'

export default function SpatnaVazba() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const { pathname } = useLocation()
  const rola = pathname.startsWith('/najomnik') ? 'nájomník' : 'prenajímateľ'
  const [text, setText] = useState('')
  const [hodnotenie, setHodnotenie] = useState<number>()
  const [chyba, setChyba] = useState('')
  const odosli = () => {
    if (text.trim().length < 5) return setChyba('Napíšte aspoň krátku vetu.')
    zmen((d) => { d.spatnaVazba.unshift({ id: noveId('sv-'), text: text.trim(), hodnotenie, rola, cas: teraz() }) }, { toast: 'Ďakujeme za spätnú väzbu.', vratitelne: false })
    setText('')
    setHodnotenie(undefined)
  }
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Hlavicka nadpis="Spätná väzba" popis="Čo vám chýba, čo nefunguje, čo je zbytočné? Píšte rovno." />
      <Karta className="p-4 sm:p-5">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); odosli() }}>
          <fieldset>
            <legend className="mb-2 text-[15px] font-semibold">Ako by ste Contur ohodnotili? (nepovinné)</legend>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className={`grid size-12 cursor-pointer place-items-center rounded-[12px] border font-bold ${hodnotenie === n ? 'border-accent bg-accent-soft text-accent-ink' : 'border-line-strong'}`}>
                  <input type="radio" name="hodnotenie" value={n} checked={hodnotenie === n} onChange={() => setHodnotenie(n)} className="sr-only" />
                  {n}
                </label>
              ))}
            </div>
            <p className="mt-1 text-sm text-muted">1 = vôbec, 5 = výborne</p>
          </fieldset>
          <TextovePole label="Vaša správa" rows={5} value={text} onChange={(e) => { setText(e.target.value); setChyba('') }} chyba={chyba} />
          <p className="text-sm text-muted">Demo: spätná väzba sa uloží len vo vašom prehliadači. Pošlite nám export.</p>
          <Tlacidlo type="submit">Odoslať</Tlacidlo>
        </form>
      </Karta>
      <Sekcia nadpis={`Uložená spätná väzba (${db.spatnaVazba.length})`} akcia={db.spatnaVazba.length > 0 && <Tlacidlo velkost="sm" varianta="secondary" ikona={<Download size={16} />} onClick={() => stiahniSubor('contur-spatna-vazba.json', JSON.stringify(db.spatnaVazba, null, 2), 'application/json')}>Export</Tlacidlo>}>
        {db.spatnaVazba.length === 0 ? <p className="text-muted">Zatiaľ nič.</p> : (
          <Karta><ul className="divide-y divide-line">
            {db.spatnaVazba.map((s) => <li key={s.id} className="px-4 py-3"><p className="whitespace-pre-line">{s.text}</p><p className="mt-1 text-sm text-muted">{s.rola} · {datumCas(s.cas)}{s.hodnotenie ? ` · hodnotenie ${s.hodnotenie}/5` : ''}</p></li>)}
          </ul></Karta>
        )}
      </Sekcia>
    </div>
  )
}
