import { useState } from 'react'
import { useNajomnik } from './useNajomnik'
import { useDb } from '../../store/databaza'
import { dnes } from '../../domain/datumy'
import { datum, cislo } from '../../domain/format'
import { noveId } from '../../domain/id'
import { NAZVY_MERACOV, JEDNOTKY_MERACOV, type Merac } from '../../domain/typy'
import { Hlavicka, Karta } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Pole } from '../../components/ui/Pole'
import { Dialog } from '../../components/ui/Dialog'
import { Prazdne } from '../../components/ui/Stavy'
import { zmensiObrazok } from '../../utils/obrazok'

export default function NMerace() {
  const { db, byt, najomnik, zmluva } = useNajomnik()
  const [merac, setMerac] = useState<Merac | null>(null)
  const merace = db.merace.filter((m) => m.bytId === byt?.id)
  return (
    <div>
      <Hlavicka nadpis="Stav meračov" popis="Zapíšte stav a priložte fotku merača." />
      {merace.length === 0 ? <Prazdne nadpis="Byt nemá zapísané merače" /> : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {merace.map((m) => {
            const o = db.odpocty.filter((x) => x.meracId === m.id).sort((a, b) => b.datum.localeCompare(a.datum))[0]
            const pri = db.odpocty.find((x) => x.meracId === m.id && x.datum === zmluva?.od)
            return (
              <li key={m.id}><Karta className="flex items-center justify-between gap-3 p-4">
                <span><span className="block font-bold">{NAZVY_MERACOV[m.typ]}</span><span className="block text-sm text-muted">Merač č. {m.cislo}</span>
                  <span className="block text-sm text-muted">Posledný: {o ? `${o.stav.toLocaleString('sk-SK')} ${JEDNOTKY_MERACOV[m.typ]}, ${datum(o.datum)}` : '—'}</span>
                  {pri && <span className="block text-sm text-muted">Pri odovzdaní bytu ({datum(pri.datum)}): {pri.stav.toLocaleString('sk-SK')} {JEDNOTKY_MERACOV[m.typ]}</span>}</span>
                <Tlacidlo velkost="sm" onClick={() => setMerac(m)}>Zadať</Tlacidlo>
              </Karta></li>
            )
          })}
        </ul>
      )}
      {merac && <ZadatOdpocet merac={merac} zavri={() => setMerac(null)} meno={najomnik?.meno ?? ''} />}
    </div>
  )
}

function ZadatOdpocet({ merac, zavri, meno }: { merac: Merac; zavri: () => void; meno: string }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const posledny = db.odpocty.filter((o) => o.meracId === merac.id).sort((a, b) => b.datum.localeCompare(a.datum))[0]
  const [stav, setStav] = useState('')
  const [fotka, setFotka] = useState<string>()
  const [chyba, setChyba] = useState('')
  const uloz = () => {
    const h = cislo(stav)
    if (Number.isNaN(h)) return setChyba('Zadajte stav ako číslo.')
    if (posledny && h < posledny.stav) return setChyba('Stav je nižší ako posledný odpočet. Skontrolujte číslo.')
    zmen((d) => { d.odpocty.push({ id: noveId('o-'), meracId: merac.id, datum: dnes(), stav: h, fotka, zadal: 'najomnik' }) }, { aktivita: `Zadal odpočet ${NAZVY_MERACOV[merac.typ]}: ${h}`, kto: `${meno} (nájomník)`, toast: 'Ďakujeme, odpočet je uložený.', vratitelne: false })
    zavri()
  }
  return (
    <Dialog otvoreny zatvor={zavri} nadpis={NAZVY_MERACOV[merac.typ]} paticka={<><Tlacidlo varianta="secondary" onClick={zavri}>Zrušiť</Tlacidlo><Tlacidlo onClick={uloz}>Uložiť</Tlacidlo></>}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); uloz() }}>
        <Pole label={`Stav (${JEDNOTKY_MERACOV[merac.typ]})`} inputMode="decimal" value={stav} onChange={(e) => { setStav(e.target.value); setChyba('') }} chyba={chyba} napoveda={posledny ? `Posledný stav: ${posledny.stav.toLocaleString('sk-SK')}` : undefined} autoFocus />
        <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-[12px] border border-line-strong font-semibold hover:bg-surface-2">
          {fotka ? 'Zmeniť fotku' : 'Odfotiť merač'}
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { try { setFotka(await zmensiObrazok(f, 480, 0.6)) } catch (err) { setChyba((err as Error).message) } } }} />
        </label>
        {fotka && <img src={fotka} alt="Fotka merača" className="max-h-48 rounded-lg" />}
      </form>
    </Dialog>
  )
}
