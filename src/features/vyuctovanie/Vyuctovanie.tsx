import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDb } from '../../store/databaza'
import { dnes, teraz } from '../../domain/datumy'
import { eur, datum, cislo } from '../../domain/format'
import { noveId } from '../../domain/id'
import { vypocitajVyuctovanie, zaplateneZalohy } from '../../domain/vypocty/vyuctovanie'
import { NAZVY_ZALOH, NAZVY_MERACOV, JEDNOTKY_MERACOV, type TypZalohy } from '../../domain/typy'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Tlacidlo, TlacidloOdkaz } from '../../components/ui/Button'
import { Pole, Vyber } from '../../components/ui/Pole'
import { Prazdne, Upozornenie } from '../../components/ui/Stavy'
import { Stitok } from '../../components/ui/Stitok'
import { Vysvetlivka } from '../../components/ui/Vysvetlivka'

export default function Vyuctovanie() {
  const db = useDb((s) => s.db)
  const [params, setParams] = useSearchParams()
  const den = useMemo(() => dnes(), [])
  const rokTeraz = Number(den.slice(0, 4))
  const zmluvy = db.zmluvy.filter((z) => z.stav !== 'navrh')
  const zmluvaId = params.get('z') ?? zmluvy.find((z) => z.stav === 'podpisana')?.id ?? zmluvy[0]?.id ?? ''
  const rok = Number(params.get('rok') ?? rokTeraz - 1)
  const existujuce = [...db.vyuctovania].sort((a, b) => b.rok - a.rok)
  const hotove = db.vyuctovania.find((v) => v.zmluvaId === zmluvaId && v.rok === rok)

  return (
    <div className="space-y-6">
      <Hlavicka nadpis="Vyúčtovanie" popis={<>Raz ročne porovnáte zálohy<Vysvetlivka pojem="zalohy" /> so skutočnými nákladmi.<Vysvetlivka pojem="vyuctovanie" /></>} />
      {zmluvy.length === 0 ? <Prazdne nadpis="Nemáte zmluvu na vyúčtovanie" /> : (
        <>
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <Vyber label="Nájomník a byt" value={zmluvaId} onChange={(e) => setParams({ z: e.target.value, rok: String(rok) }, { replace: true })}>
              {zmluvy.map((z) => <option key={z.id} value={z.id}>{z.najomnikMeno} – {db.byty.find((b) => b.id === z.bytId)?.mesto}</option>)}
            </Vyber>
            <Vyber label="Rok" value={String(rok)} onChange={(e) => setParams({ z: zmluvaId, rok: e.target.value }, { replace: true })}>
              {[rokTeraz, rokTeraz - 1, rokTeraz - 2].map((r) => <option key={r} value={r}>{r}</option>)}
            </Vyber>
          </div>
          {hotove ? (
            <Upozornenie ton="ok" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>Vyúčtovanie za rok {rok} je hotové ({datum(hotove.vytvorene)}).</span>
              {hotove.dokumentId && <TlacidloOdkaz to={`/app/dokumenty/${hotove.dokumentId}`}>Otvoriť PDF</TlacidloOdkaz>}
            </Upozornenie>
          ) : (
            <Formular key={`${zmluvaId}-${rok}`} zmluvaId={zmluvaId} rok={rok} />
          )}
        </>
      )}
      <Sekcia nadpis="Hotové vyúčtovania">
        {existujuce.length === 0 ? <p className="text-muted">Zatiaľ žiadne.</p> : (
          <Karta><ul className="divide-y divide-line">
            {existujuce.map((v) => {
              const r = vypocitajVyuctovanie(v.zaplateneZalohy, v.naklady)
              const z = db.zmluvy.find((x) => x.id === v.zmluvaId)
              return (
                <li key={v.id}><Link to={v.dokumentId ? `/app/dokumenty/${v.dokumentId}` : '#'} className="flex min-h-14 flex-wrap items-center justify-between gap-2 px-4 py-2 hover:bg-surface-2">
                  <span className="font-medium">{v.rok} · {z?.najomnikMeno}</span>
                  <Stitok ton={r.vysledok >= 0 ? 'ok' : 'warn'}>{r.vysledok >= 0 ? `Preplatok ${eur(r.vysledok)}` : `Nedoplatok ${eur(-r.vysledok)}`}</Stitok>
                </Link></li>
              )
            })}
          </ul></Karta>
        )}
      </Sekcia>
    </div>
  )
}

function Formular({ zmluvaId, rok }: { zmluvaId: string; rok: number }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const z = db.zmluvy.find((x) => x.id === zmluvaId)!
  const predpisy = db.predpisy.filter((p) => p.zmluvaId === z.id && p.mesiac.startsWith(String(rok)))
  const zalohy = zaplateneZalohy(predpisy, db.platby)
  const typy = Array.from(new Set([...(Object.keys(z.zalohy) as TypZalohy[]), ...(Object.keys(zalohy) as TypZalohy[])]))
  const [naklady, setNaklady] = useState<Record<string, string>>(() => Object.fromEntries(typy.map((t) => [t, ''])))
  const merace = db.merace.filter((m) => m.bytId === z.bytId)
  const najblizsi = (meracId: string, d: string) => {
    const o = db.odpocty.filter((x) => x.meracId === meracId).sort((a, b) => Math.abs(new Date(a.datum).getTime() - new Date(d).getTime()) - Math.abs(new Date(b.datum).getTime() - new Date(d).getTime()))[0]
    return o ? String(o.stav).replace('.', ',') : ''
  }
  const [odpocty, setOdpocty] = useState<Record<string, { z: string; k: string }>>(() => Object.fromEntries(merace.map((m) => [m.id, { z: najblizsi(m.id, `${rok}-01-01`), k: najblizsi(m.id, `${rok}-12-31`) }])))
  const [chyba, setChyba] = useState('')
  const nakladyCisla = typy.map((t) => ({ typ: t, suma: cislo(naklady[t] ?? '') || 0 }))
  const r = vypocitajVyuctovanie(zalohy, nakladyCisla)
  const vsetkyVyplnene = typy.every((t) => !Number.isNaN(cislo(naklady[t] ?? '')))

  const uloz = (aplikovatZalohy: boolean) => {
    if (!vsetkyVyplnene) return setChyba('Doplňte skutočné náklady pre každú položku (aj 0).')
    const vid = noveId('vy-')
    const did = noveId('d-')
    zmen(
      (d) => {
        d.vyuctovania.push({ id: vid, bytId: z.bytId, zmluvaId: z.id, rok, zaplateneZalohy: zalohy, naklady: nakladyCisla, odpocty: merace.map((m) => ({ meracId: m.id, zaciatok: cislo(odpocty[m.id].z) || 0, koniec: cislo(odpocty[m.id].k) || 0 })), vytvorene: teraz(), dokumentId: did })
        d.dokumenty.push({ id: did, typ: 'vyuctovanie', nazov: `Vyúčtovanie záloh za rok ${rok} – ${z.najomnikMeno}`, bytId: z.bytId, zmluvaId: z.id, vytvorene: teraz(), data: { vyuctovanieId: vid }, podpisy: [] })
        if (aplikovatZalohy) {
          const zz = d.zmluvy.find((x) => x.id === z.id)!
          zz.zalohy = { ...zz.zalohy, ...r.noveZalohyMesacne }
        }
      },
      { aktivita: `Vytvoril vyúčtovanie za rok ${rok} (${z.najomnikMeno})`, toast: aplikovatZalohy ? 'Vyúčtovanie je hotové a nové zálohy platia od ďalšieho predpisu.' : 'Vyúčtovanie je hotové.' },
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <Sekcia nadpis="1. Zaplatené zálohy">
          <Karta className="p-4">
            {predpisy.length === 0 ? <p className="text-muted">V roku {rok} nie sú predpisy pre túto zmluvu.</p> : (
              <dl className="space-y-1.5 text-base">
                {typy.map((t) => <div key={t} className="flex justify-between"><dt>{NAZVY_ZALOH[t]}</dt><dd className="num font-semibold">{eur(zalohy[t] ?? 0)}</dd></div>)}
                <p className="pt-1 text-sm text-muted">Spočítané z {predpisy.length} predpisov a prijatých platieb.</p>
              </dl>
            )}
          </Karta>
        </Sekcia>
        <Sekcia nadpis="2. Skutočné náklady">
          <Karta className="space-y-4 p-4">
            <p className="text-base text-muted">Prepíšte sumy z ročného vyúčtovania správcu domu a faktúr dodávateľov.</p>
            {typy.map((t) => <Pole key={t} label={`${NAZVY_ZALOH[t]} (€)`} inputMode="decimal" value={naklady[t]} onChange={(e) => { setNaklady({ ...naklady, [t]: e.target.value }); setChyba('') }} />)}
          </Karta>
        </Sekcia>
        {merace.length > 0 && (
          <Sekcia nadpis="3. Odpočty meračov">
            <Karta className="space-y-4 p-4">
              {merace.map((m) => (
                <fieldset key={m.id} className="grid grid-cols-2 gap-3">
                  <legend className="col-span-2 mb-1 text-base font-semibold">{NAZVY_MERACOV[m.typ]} ({JEDNOTKY_MERACOV[m.typ]})</legend>
                  <Pole label="Začiatok roka" inputMode="decimal" value={odpocty[m.id].z} onChange={(e) => setOdpocty({ ...odpocty, [m.id]: { ...odpocty[m.id], z: e.target.value } })} />
                  <Pole label="Koniec roka" inputMode="decimal" value={odpocty[m.id].k} onChange={(e) => setOdpocty({ ...odpocty, [m.id]: { ...odpocty[m.id], k: e.target.value } })} />
                </fieldset>
              ))}
            </Karta>
          </Sekcia>
        )}
      </div>
      <Sekcia nadpis="Výsledok">
        <Karta className="space-y-4 p-4 lg:sticky lg:top-6">
          <table className="w-full text-base">
            <caption className="sr-only">Výsledok vyúčtovania</caption>
            <thead><tr className="text-left text-sm text-muted"><th className="pb-1 font-medium">Položka</th><th className="pb-1 text-right font-medium">Rozdiel</th></tr></thead>
            <tbody>
              {r.riadky.map((x) => <tr key={x.typ} className="border-t border-line"><td className="py-1.5">{NAZVY_ZALOH[x.typ]}</td><td className={`num py-1.5 text-right font-semibold ${x.rozdiel < 0 ? 'text-err-ink' : 'text-ok-ink'}`}>{eur(x.rozdiel)}</td></tr>)}
            </tbody>
          </table>
          <div className={`rounded-[12px] p-4 ${r.vysledok >= 0 ? 'bg-ok-soft text-ok-ink' : 'bg-warn-soft text-warn-ink'}`}>
            <p className="text-sm font-semibold">{r.vysledok >= 0 ? 'Preplatok nájomníka' : 'Nedoplatok nájomníka'}</p>
            <p className="num text-3xl font-extrabold">{eur(Math.abs(r.vysledok))}</p>
          </div>
          <div>
            <p className="text-sm font-semibold">Návrh nových mesačných záloh</p>
            <ul className="mt-1 text-base">{Object.entries(r.noveZalohyMesacne).map(([t, s]) => <li key={t} className="flex justify-between"><span>{NAZVY_ZALOH[t as TypZalohy]}</span><span className="num">{eur(s ?? 0)} <span className="text-muted">(teraz {eur(z.zalohy[t as TypZalohy] ?? 0)})</span></span></li>)}</ul>
          </div>
          {chyba && <p role="alert" className="text-sm font-medium text-err-ink">{chyba}</p>}
          <div className="flex flex-col gap-2">
            <Tlacidlo onClick={() => uloz(true)} disabled={predpisy.length === 0}>Uložiť a použiť nové zálohy</Tlacidlo>
            <Tlacidlo varianta="secondary" onClick={() => uloz(false)} disabled={predpisy.length === 0}>Uložiť bez zmeny záloh</Tlacidlo>
          </div>
        </Karta>
      </Sekcia>
    </div>
  )
}
