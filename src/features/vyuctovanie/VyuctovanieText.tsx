import { useDb } from '../../store/databaza'
import { vypocitajVyuctovanie } from '../../domain/vypocty/vyuctovanie'
import { NAZVY_ZALOH, NAZVY_MERACOV, JEDNOTKY_MERACOV, type Vyuctovanie } from '../../domain/typy'
import { eur, datum } from '../../domain/format'

/** Text vyúčtovania pre nájomníka (aj na tlač/PDF). */
export function VyuctovanieText({ vyuctovanie: v }: { vyuctovanie: Vyuctovanie }) {
  const db = useDb((s) => s.db)
  const z = db.zmluvy.find((x) => x.id === v.zmluvaId)
  const byt = db.byty.find((b) => b.id === v.bytId)
  const r = vypocitajVyuctovanie(v.zaplateneZalohy, v.naklady)
  const lehota = 30
  return (
    <div className="space-y-4">
      <p>Prenajímateľ: {db.prenajimatel.meno} · Nájomca: {z?.najomnikMeno} · Byt: {byt?.adresa}, {byt?.mesto}</p>
      <p>Obdobie: 1. 1. – 31. 12. {v.rok}</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-[15px]">
          <caption className="sr-only">Vyúčtovanie podľa položiek</caption>
          <thead><tr className="border-b-2 border-[#1B1F22] text-left"><th className="py-1.5 pr-2">Položka</th><th className="py-1.5 text-right">Zálohy</th><th className="py-1.5 text-right">Náklady</th><th className="py-1.5 text-right">Rozdiel</th></tr></thead>
          <tbody>
            {r.riadky.map((x) => (
              <tr key={x.typ} className="border-b border-[#ddd]">
                <td className="py-1.5 pr-2">{NAZVY_ZALOH[x.typ]}</td>
                <td className="num py-1.5 text-right">{eur(x.zalohy)}</td>
                <td className="num py-1.5 text-right">{eur(x.naklady)}</td>
                <td className={`num py-1.5 text-right font-semibold ${x.rozdiel < 0 ? 'text-[#A11818]' : 'text-[#48604A]'}`}>{eur(x.rozdiel)}</td>
              </tr>
            ))}
            <tr className="font-bold"><td className="py-2">Spolu</td><td className="num py-2 text-right">{eur(r.zalohySpolu)}</td><td className="num py-2 text-right">{eur(r.nakladySpolu)}</td><td className="num py-2 text-right">{eur(r.vysledok)}</td></tr>
          </tbody>
        </table>
      </div>
      <p className="rounded-lg border border-[#ccc] p-3 text-base font-bold">
        {r.vysledok >= 0 ? `Preplatok ${eur(r.vysledok)} vám vrátime do ${lehota} dní na váš účet.` : `Nedoplatok ${eur(-r.vysledok)} prosím uhraďte do ${lehota} dní na účet ${db.prenajimatel.iban}.`}
      </p>
      {v.odpocty.length > 0 && (
        <div>
          <h3 className="mb-1 font-bold">Odpočty meračov</h3>
          <ul className="text-[15px]">
            {v.odpocty.map((o) => {
              const m = db.merace.find((x) => x.id === o.meracId)
              return m ? <li key={o.meracId}>{NAZVY_MERACOV[m.typ]}: {o.zaciatok.toLocaleString('sk-SK')} → {o.koniec.toLocaleString('sk-SK')} {JEDNOTKY_MERACOV[m.typ]} (spotreba {(Math.round((o.koniec - o.zaciatok) * 10) / 10).toLocaleString('sk-SK')})</li> : null
            })}
          </ul>
        </div>
      )}
      <div>
        <h3 className="mb-1 font-bold">Návrh nových mesačných záloh</h3>
        <p className="text-[15px]">{Object.entries(r.noveZalohyMesacne).map(([t, s]) => `${NAZVY_ZALOH[t as keyof typeof NAZVY_ZALOH]}: ${eur(s ?? 0)}`).join(' · ')}</p>
      </div>
      <p className="text-sm">Vyhotovené {datum(v.vytvorene)}. Podklady (faktúry správcu domu a dodávateľov) sú k nahliadnutiu u prenajímateľa.</p>
    </div>
  )
}
