import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ExternalLink, Sparkles, CircleCheck, Circle } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { dnes } from '../../domain/datumy'
import { cislo } from '../../domain/format'
import type { Inzerat as TInzerat } from '../../domain/typy'
import { generujInzerat, textPrePortal, PORTALY, KONTROLNY_ZOZNAM_INZERATU, type VariantInzeratu, type Portal } from '../../sablony/inzerat'
import { odkazAplikacie } from '../../data/texty'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Pole, TextovePole, Vyber } from '../../components/ui/Pole'
import { Zalozky } from '../../components/ui/Zalozky'
import { Prazdne } from '../../components/ui/Stavy'
import { TlacidloKopirovat } from '../../components/ui/Kopirovat'
import { FotkaZastupna } from '../../components/FotkaZastupna'
import { zmensiObrazok } from '../../utils/obrazok'

export default function Inzerat() {
  const db = useDb((s) => s.db)
  const [params, setParams] = useSearchParams()
  const bytId = params.get('byt') ?? db.byty.find((b) => b.inzerat?.aktivny)?.id ?? db.byty[0]?.id
  const byt = db.byty.find((b) => b.id === bytId)
  if (!byt) return <Prazdne nadpis="Najprv pridajte byt" />
  return (
    <div className="space-y-6">
      <Hlavicka nadpis="Inzerát" popis="Napíšte inzerát raz a skopírujte ho na portály. Záujemcov potom vybavíte tu." />
      <div className="max-w-md">
        <Vyber label="Byt" value={byt.id} onChange={(e) => setParams({ byt: e.target.value }, { replace: true })}>
          {db.byty.map((b) => <option key={b.id} value={b.id}>{b.nazov}</option>)}
        </Vyber>
      </div>
      <Formular key={byt.id} bytId={byt.id} />
    </div>
  )
}

function predvoleny(najom: number): TInzerat {
  return { aktivny: false, nadpis: '', popis: '', dostupnyOd: dnes(), zvierata: 'dohodou', fajcenie: 'nie', zabezpeka: najom * 2, energieOdhad: 0, fotky: [], publikovaneNa: [] }
}

function Formular({ bytId }: { bytId: string }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const byt = db.byty.find((b) => b.id === bytId)!
  const [inz, setInz] = useState<TInzerat>(() => byt.inzerat ?? { ...predvoleny(byt.najom), nadpis: `Prenájom: ${byt.nazov}, ${byt.vymera} m²` })
  const [variant, setVariant] = useState<VariantInzeratu>('vecny')
  const [chyba, setChyba] = useState('')
  const odkaz = odkazAplikacie(`/byt/${byt.id}`)
  const hotove: Record<string, boolean> = { cena: byt.najom > 0, energie: inz.energieOdhad > 0, zabezpeka: inz.zabezpeka >= 0, dostupnost: !!inz.dostupnyOd, zvierata: !!inz.zvierata, fajcenie: !!inz.fajcenie }

  const uloz = (aktivny = inz.aktivny) => {
    if (!inz.nadpis.trim() || inz.popis.trim().length < 20) return setChyba('Doplňte nadpis a popis (aspoň jednu-dve vety).')
    setChyba('')
    zmen((d) => { const b = d.byty.find((x) => x.id === byt.id)!; b.inzerat = { ...inz, aktivny }; if (aktivny && !b.volnyOd) b.volnyOd = dnes() }, { aktivita: `${aktivny ? 'Zverejnil' : 'Uložil'} inzerát „${inz.nadpis}“`, toast: aktivny ? 'Inzerát je aktívny. Verejná stránka bytu je dostupná.' : 'Inzerát je uložený.' })
    setInz((x) => ({ ...x, aktivny }))
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <Sekcia nadpis="Údaje inzerátu">
        <Karta className="space-y-4 p-4">
          <Pole label="Nadpis" value={inz.nadpis} onChange={(e) => setInz({ ...inz, nadpis: e.target.value })} />
          <TextovePole label="Popis bytu" rows={5} value={inz.popis} onChange={(e) => setInz({ ...inz, popis: e.target.value })} napoveda="Čo je na byte dobré: stav, vybavenie, okolie, doprava." />
          <div className="grid grid-cols-2 gap-3">
            <Pole label="Voľný od" type="date" value={inz.dostupnyOd} onChange={(e) => setInz({ ...inz, dostupnyOd: e.target.value })} />
            <Pole label="Energie odhad (€/mes.)" inputMode="decimal" value={String(inz.energieOdhad || '')} onChange={(e) => setInz({ ...inz, energieOdhad: cislo(e.target.value) || 0 })} />
            <Pole label="Zábezpeka (€)" inputMode="decimal" value={String(inz.zabezpeka)} onChange={(e) => setInz({ ...inz, zabezpeka: cislo(e.target.value) || 0 })} />
            <Pole label="Nájom (€/mes.)" value={String(byt.najom)} readOnly napoveda="Mení sa v detaile bytu." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Vyber label="Domáce zvieratá" value={inz.zvierata} onChange={(e) => setInz({ ...inz, zvierata: e.target.value as TInzerat['zvierata'] })}><option value="nie">Nie</option><option value="dohodou">Po dohode</option><option value="ano">Áno</option></Vyber>
            <Vyber label="Fajčenie" value={inz.fajcenie} onChange={(e) => setInz({ ...inz, fajcenie: e.target.value as TInzerat['fajcenie'] })}><option value="nie">Nie</option><option value="ano">Áno</option></Vyber>
          </div>
          <div>
            <p className="mb-2 text-[15px] font-semibold">Fotky</p>
            <ul className="grid grid-cols-3 gap-2">
              {inz.fotky.map((f, i) => <li key={i}><FotkaZastupna popis={f} className="text-[13px]" /></li>)}
              <li>
                <label className="grid aspect-[4/3] cursor-pointer place-items-center rounded-card border-2 border-dashed border-line-strong text-center text-sm font-semibold hover:bg-surface-2">
                  + Pridať
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={async (e) => { try { const n = await Promise.all(Array.from(e.target.files ?? []).slice(0, 4).map((x) => zmensiObrazok(x, 640, 0.65))); setInz((x) => ({ ...x, fotky: [...x.fotky, ...n].slice(0, 8) })) } catch (err) { setChyba((err as Error).message) } }} />
                </label>
              </li>
            </ul>
          </div>
          <div>
            <p className="mb-1 text-[15px] font-semibold">Kontrolný zoznam</p>
            <ul className="grid grid-cols-2 gap-1 text-[15px]">
              {KONTROLNY_ZOZNAM_INZERATU.map((k) => (
                <li key={k.id} className={`flex items-center gap-2 ${hotove[k.id] ? 'text-ok-ink' : 'text-muted'}`}>{hotove[k.id] ? <CircleCheck size={18} aria-hidden /> : <Circle size={18} aria-hidden />}{k.text}<span className="sr-only">{hotove[k.id] ? ' – vyplnené' : ' – chýba'}</span></li>
              ))}
            </ul>
          </div>
          {chyba && <p role="alert" className="text-sm font-medium text-err-ink">{chyba}</p>}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Tlacidlo onClick={() => uloz(true)}>{inz.aktivny ? 'Uložiť zmeny' : 'Zverejniť inzerát'}</Tlacidlo>
            {inz.aktivny ? <Tlacidlo varianta="secondary" onClick={() => uloz(false)}>Skryť inzerát</Tlacidlo> : <Tlacidlo varianta="secondary" onClick={() => uloz(false)}>Uložiť ako koncept</Tlacidlo>}
          </div>
        </Karta>
      </Sekcia>

      <div className="space-y-6">
        <Sekcia nadpis="Text inzerátu">
          <Karta className="space-y-4 p-4">
            <Zalozky label="Variant textu" hodnota={variant} zmen={setVariant} moznosti={[{ id: 'vecny', nazov: 'Vecný' }, { id: 'priatelsky', nazov: 'Priateľský' }, { id: 'kratky', nazov: 'Krátky' }]} />
            <pre className="max-h-80 overflow-auto rounded-[12px] bg-surface-2 p-3 font-sans text-[15px] whitespace-pre-wrap">{generujInzerat(byt, inz, variant)}</pre>
            <p className="flex items-start gap-2 text-sm text-muted"><Sparkles size={16} className="mt-0.5 shrink-0" aria-hidden /> Texty teraz skladáme zo šablón. Neskôr tu bude návrh pomocou AI.</p>
          </Karta>
        </Sekcia>
        <Sekcia nadpis="Kopírovať na portál">
          <Karta className="space-y-2 p-4">
            {(Object.keys(PORTALY) as Portal[]).map((p) => (
              <TlacidloKopirovat key={p} plnaSirka text={textPrePortal(byt, inz, p, odkaz)}>Kopírovať pre {PORTALY[p].nazov}</TlacidloKopirovat>
            ))}
            <p className="text-sm text-muted">Text sa prispôsobí dĺžke a formátu portálu. Contur sa na portály nepripája, text vložíte sami.</p>
          </Karta>
        </Sekcia>
        <Sekcia nadpis="Verejná stránka bytu">
          <Karta className="space-y-3 p-4">
            <p className="text-[15px]">Záujemcovia si na nej vyberú termín obhliadky a pošlú prihlášku.</p>
            <p className="rounded-lg bg-surface-2 px-3 py-2 font-mono text-sm break-all">{odkaz}</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <TlacidloKopirovat text={odkaz}>Kopírovať odkaz</TlacidloKopirovat>
              <Link to={`/byt/${byt.id}`} target="_blank" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] px-4 font-semibold text-accent-ink hover:bg-surface-2">Otvoriť <ExternalLink size={16} aria-hidden /><span className="sr-only">(nové okno)</span></Link>
            </div>
            {!inz.aktivny && <p className="text-sm text-warn-ink">Inzerát nie je zverejnený, stránka ukáže „Byt nie je v ponuke“.</p>}
          </Karta>
        </Sekcia>
      </div>
    </div>
  )
}
