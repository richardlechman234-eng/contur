import { useState } from 'react'
import { ArrowLeft, Download, ChevronRight } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { teraz } from '../../domain/datumy'
import { datumCas } from '../../domain/format'
import { noveId } from '../../domain/id'
import { Hlavicka, Karta } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Prazdne } from '../../components/ui/Stavy'
import { Stitok } from '../../components/ui/Stitok'
import { Vlakno } from '../../components/Vlakno'
import { naCsv, stiahniSubor } from '../../utils/obrazok'

export default function Spravy() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const [vlakno, setVlakno] = useState<string | null>(null)

  const vlakna = Array.from(new Set(db.spravy.map((s) => s.vlakno)))
    .concat(db.najomnici.filter((n) => n.aktivny && !db.spravy.some((s) => s.vlakno === n.id)).map((n) => n.id))
    .map((id) => {
      const n = db.najomnici.find((x) => x.id === id)
      const u = db.uchadzaci.find((x) => x.id === id)
      const spravy = db.spravy.filter((s) => s.vlakno === id).sort((a, b) => a.cas.localeCompare(b.cas))
      const bytId = n?.bytId ?? u?.bytId ?? spravy[0]?.bytId ?? ''
      return { id, meno: n?.meno ?? u?.meno ?? 'Neznámy', rola: n ? 'nájomník' : 'záujemca', bytId, spravy, posledna: spravy[spravy.length - 1] }
    })
    .filter((v) => v.meno !== 'Neznámy')
    .sort((a, b) => (b.posledna?.cas ?? '').localeCompare(a.posledna?.cas ?? ''))

  const vybrane = vlakna.find((v) => v.id === vlakno)

  const exportuj = () => {
    const riadky: (string | number)[][] = [['Čas', 'Byt', 'Konverzácia', 'Od', 'Text']]
    for (const s of [...db.spravy].sort((a, b) => a.cas.localeCompare(b.cas))) {
      const v = vlakna.find((x) => x.id === s.vlakno)
      riadky.push([s.cas.replace('T', ' '), db.byty.find((b) => b.id === s.bytId)?.nazov ?? '', v?.meno ?? s.vlakno, s.od === 'prenajimatel' ? db.prenajimatel.meno : (v?.meno ?? s.od), s.text])
    }
    stiahniSubor('najomko-spravy.csv', naCsv(riadky), 'text/csv')
  }

  const zoznam = (
    <Karta><ul className="divide-y divide-line">
      {vlakna.map((v) => (
        <li key={v.id}>
          <button type="button" onClick={() => setVlakno(v.id)} className={`flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface-2 ${vlakno === v.id ? 'bg-accent-soft' : ''}`} aria-current={vlakno === v.id}>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2"><span className="font-semibold">{v.meno}</span><Stitok>{v.rola}</Stitok></span>
              <span className="block truncate text-sm text-muted">{v.posledna ? v.posledna.text : 'Zatiaľ bez správ'}</span>
            </span>
            {v.posledna && <span className="shrink-0 text-[13px] text-muted">{datumCas(v.posledna.cas).split(',')[0]}</span>}
            <ChevronRight size={18} className="shrink-0 text-muted lg:hidden" aria-hidden />
          </button>
        </li>
      ))}
    </ul></Karta>
  )

  return (
    <div className="space-y-5">
      <Hlavicka nadpis="Správy" popis="Všetka komunikácia na jednom mieste, viazaná na byt." akcie={<Tlacidlo varianta="secondary" ikona={<Download size={18} />} onClick={exportuj}>Export CSV</Tlacidlo>} />
      {vlakna.length === 0 ? <Prazdne nadpis="Žiadne správy" /> : (
        <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
          <div className={`min-w-0 ${vybrane ? "hidden lg:block" : ""}`}>{zoznam}</div>
          {vybrane ? (
            <section aria-label={`Konverzácia: ${vybrane.meno}`} className="min-w-0">
              <button type="button" onClick={() => setVlakno(null)} className="mb-3 inline-flex min-h-11 items-center gap-1 font-semibold text-muted lg:hidden"><ArrowLeft size={18} aria-hidden /> Všetky konverzácie</button>
              <h2 className="mb-1 text-lg font-bold">{vybrane.meno}</h2>
              <p className="mb-4 text-sm text-muted">{db.byty.find((b) => b.id === vybrane.bytId)?.nazov}</p>
              <Vlakno
                spravy={vybrane.spravy}
                ja="prenajimatel"
                mena={{ prenajimatel: 'Vy', najomnik: vybrane.meno, uchadzac: vybrane.meno }}
                odoslat={(text) => zmen((d) => { d.spravy.push({ id: noveId('s-'), bytId: vybrane.bytId, vlakno: vybrane.id, od: 'prenajimatel', text, cas: teraz() }) }, { vratitelne: false })}
              />
            </section>
          ) : (
            <p className="hidden self-center text-center text-muted lg:block">Vyberte konverzáciu.</p>
          )}
        </div>
      )}
    </div>
  )
}
