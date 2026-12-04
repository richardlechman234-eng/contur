import { useState } from 'react'
import { PenLine, CircleCheck } from 'lucide-react'
import type { Clanok } from '../sablony/dokumenty'
import type { Podpis } from '../domain/typy'
import { datumCas } from '../domain/format'
import { teraz } from '../domain/datumy'
import { Tlacidlo } from './ui/Button'
import { Pole } from './ui/Pole'
import { Dialog } from './ui/Dialog'

export function TextClankov({ clanky, cislovat = true }: { clanky: Clanok[]; cislovat?: boolean }) {
  let n = 0
  return (
    <div className="space-y-4">
      {clanky.map((c, i) => {
        if (c.nadpis) n++
        return (
          <section key={i}>
            {c.nadpis && <h3 className="mb-1 text-center font-display font-bold">{cislovat ? `Článok ${n}. ` : ''}{c.nadpis}</h3>}
            {c.odseky.map((o, j) => (
              <p key={j} className="mb-1.5">{c.nadpis && c.odseky.length > 1 ? `${j + 1}. ` : ''}{o}</p>
            ))}
          </section>
        )
      })}
    </div>
  )
}

/** Podpisové polia. V deme je podpis simulovaný (meno + čas). */
export function Podpisy({ podpisy, mena, podpis }: { podpisy: Podpis[]; mena: { prenajimatel: string; najomnik: string }; podpis?: (p: Podpis) => void }) {
  const [kto, setKto] = useState<Podpis['kto'] | null>(null)
  const [meno, setMeno] = useState('')
  const [chyba, setChyba] = useState('')
  const strany: { kto: Podpis['kto']; nazov: string }[] = [
    { kto: 'prenajimatel', nazov: 'Prenajímateľ' },
    { kto: 'najomnik', nazov: 'Nájomca' },
  ]
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2">
      {strany.map((s) => {
        const p = podpisy.find((x) => x.kto === s.kto)
        return (
          <div key={s.kto}>
            {p ? (
              <div className="rounded-lg border border-[#5F7A61]/40 bg-[#EBF0E9] px-3 py-2 text-[#48604A]">
                <p className="flex items-center gap-1.5 font-semibold"><CircleCheck size={16} aria-hidden /> Podpísané: {p.meno}</p>
                <p className="text-sm">{datumCas(p.cas)} · simulovaný elektronický podpis</p>
              </div>
            ) : podpis ? (
              <Tlacidlo varianta="secondary" plnaSirka ikona={<PenLine size={18} />} className="netlacit" onClick={() => { setKto(s.kto); setMeno(mena[s.kto]); setChyba('') }}>
                Podpísať ako {s.nazov.toLowerCase()}
              </Tlacidlo>
            ) : (
              <div className="h-12" />
            )}
            <p className="mt-2 border-t border-[#999] pt-1 text-sm">{s.nazov}: {mena[s.kto]}</p>
          </div>
        )
      })}
      {kto && podpis && (
        <Dialog
          otvoreny
          zatvor={() => setKto(null)}
          nadpis="Elektronický podpis (simulácia)"
          paticka={<><Tlacidlo varianta="secondary" onClick={() => setKto(null)}>Zrušiť</Tlacidlo><Tlacidlo onClick={() => { if (meno.trim().length < 3) return setChyba('Napíšte celé meno.'); podpis({ kto, meno: meno.trim(), cas: teraz() }); setKto(null) }}>Podpísať</Tlacidlo></>}
        >
          <p className="mb-4 text-[15px] text-muted">V deme stačí napísať meno. V ostrej verzii sa doplní skutočný elektronický podpis.</p>
          <Pole label="Celé meno" value={meno} onChange={(e) => { setMeno(e.target.value); setChyba('') }} chyba={chyba} autoFocus />
        </Dialog>
      )}
    </div>
  )
}
