import { useState } from 'react'
import { useDb } from '../../store/databaza'
import { dnes, teraz, pridajMesiace } from '../../domain/datumy'
import { cislo } from '../../domain/format'
import { noveId } from '../../domain/id'
import { NAZVY_MERACOV, JEDNOTKY_MERACOV } from '../../domain/typy'
import { NAZVY_DOKUMENTOV } from '../../sablony/dokumenty'
import { Dialog } from '../../components/ui/Dialog'
import { Tlacidlo } from '../../components/ui/Button'
import { Pole, TextovePole, Vyber } from '../../components/ui/Pole'
import { zmensiObrazok } from '../../utils/obrazok'

export type TypSablony = 'protokol' | 'dodatok' | 'vypoved' | 'vratenie-zabezpeky'

export function NovyDokument({ typ, zavri, vytvorene, zmluvaId: predvolena }: { typ: TypSablony; zavri: () => void; vytvorene: (id: string) => void; zmluvaId?: string }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const zmluvy = db.zmluvy.filter((z) => z.stav !== 'navrh' || typ === 'protokol')
  const [zmluvaId, setZmluvaId] = useState(predvolena ?? zmluvy[0]?.id ?? '')
  const z = db.zmluvy.find((x) => x.id === zmluvaId)
  const byt = db.byty.find((b) => b.id === z?.bytId)
  const den = dnes()
  const meraceText = db.merace
    .filter((m) => m.bytId === z?.bytId)
    .map((m) => {
      const o = db.odpocty.filter((x) => x.meracId === m.id).sort((a, b) => b.datum.localeCompare(a.datum))[0]
      return `${NAZVY_MERACOV[m.typ]} (č. ${m.cislo}): ${o ? `${o.stav.toLocaleString('sk-SK')} ${JEDNOTKY_MERACOV[m.typ]}` : '…'}`
    })
    .join('; ')

  const [f, setF] = useState<Record<string, string>>(() => ({
    smer: 'odovzdanie',
    datum: den,
    stav: 'Byt je čistý, steny bez poškodení, okná a dvere funkčné.',
    inventar: byt?.inventar.map((p) => `${p.nazov}${p.pocet > 1 ? ` × ${p.pocet}` : ''} (${p.stav})`).join(', ') ?? '',
    merace: meraceText,
    kluce: '2× vchod, 2× byt, 1× schránka',
    novyNajom: String(z?.najom ?? ''),
    odDatum: `${pridajMesiace(den, 1).slice(0, 7)}-01`,
    dovod: '',
    lehota: '3',
    datumDorucenia: den,
    zabezpeka: String(z?.zabezpeka ?? ''),
    zapocitane: '0',
    dovodZapoctu: '',
  }))
  const [fotky, setFotky] = useState<string[]>([])
  const [chyba, setChyba] = useState('')
  const n = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })

  const zmenZmluvu = (id: string) => {
    setZmluvaId(id)
    const zz = db.zmluvy.find((x) => x.id === id)
    setF((x) => ({ ...x, novyNajom: String(zz?.najom ?? ''), zabezpeka: String(zz?.zabezpeka ?? '') }))
  }

  const vytvor = () => {
    if (!z) return setChyba('Vyberte zmluvu.')
    if (typ === 'dodatok' && !(cislo(f.novyNajom) > 0)) return setChyba('Zadajte novú výšku nájomného.')
    if (typ === 'vypoved' && f.dovod.trim().length < 5) return setChyba('Uveďte dôvod výpovede.')
    if (typ === 'vratenie-zabezpeky' && cislo(f.zapocitane) > cislo(f.zabezpeka)) return setChyba('Započítaná suma je vyššia ako zábezpeka.')
    const id = noveId('d-')
    const data: Record<string, string | number | string[]> =
      typ === 'protokol'
        ? { smer: f.smer, datum: f.datum, stav: f.stav, inventar: f.inventar, merace: f.merace, kluce: f.kluce, fotky }
        : typ === 'dodatok'
          ? { zmena: 'najom', novyNajom: cislo(f.novyNajom), odDatum: f.odDatum, dovod: f.dovod }
          : typ === 'vypoved'
            ? { dovod: f.dovod, lehota: f.lehota, datumDorucenia: f.datumDorucenia }
            : { zabezpeka: cislo(f.zabezpeka) || 0, zapocitane: cislo(f.zapocitane) || 0, dovodZapoctu: f.dovodZapoctu, datum: f.datum }
    zmen(
      (d) => {
        d.dokumenty.push({ id, typ, nazov: `${NAZVY_DOKUMENTOV[typ]} – ${z.najomnikMeno}`, bytId: z.bytId, zmluvaId: z.id, vytvorene: teraz(), data, podpisy: [] })
      },
      { aktivita: `Vytvoril dokument „${NAZVY_DOKUMENTOV[typ]}“ (${z.najomnikMeno})`, toast: 'Dokument je vytvorený.' },
    )
    zavri()
    vytvorene(id)
  }

  return (
    <Dialog otvoreny zatvor={zavri} nadpis={NAZVY_DOKUMENTOV[typ]} paticka={<><Tlacidlo varianta="secondary" onClick={zavri}>Zrušiť</Tlacidlo><Tlacidlo onClick={vytvor}>Vytvoriť dokument</Tlacidlo></>}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); vytvor() }}>
        <Vyber label="Zmluva" value={zmluvaId} onChange={(e) => zmenZmluvu(e.target.value)}>
          {zmluvy.map((x) => <option key={x.id} value={x.id}>{x.najomnikMeno} – {db.byty.find((b) => b.id === x.bytId)?.mesto}</option>)}
        </Vyber>
        {typ === 'protokol' && (
          <>
            <Vyber label="Čo sa deje" value={f.smer} onChange={n('smer')}>
              <option value="odovzdanie">Odovzdanie bytu nájomcovi (začiatok nájmu)</option>
              <option value="vratenie">Vrátenie bytu prenajímateľovi (koniec nájmu)</option>
            </Vyber>
            <Pole label="Dátum" type="date" value={f.datum} onChange={n('datum')} />
            <TextovePole label="Stav bytu" rows={3} value={f.stav} onChange={n('stav')} />
            <TextovePole label="Inventár" rows={3} value={f.inventar} onChange={n('inventar')} />
            <TextovePole label="Stavy meračov" rows={3} value={f.merace} onChange={n('merace')} napoveda="Predvyplnené z posledných odpočtov. Prepíšte podľa skutočnosti." />
            <Pole label="Odovzdané kľúče" value={f.kluce} onChange={n('kluce')} />
            <div>
              <label className="inline-flex min-h-11 cursor-pointer items-center rounded-[12px] border border-line-strong px-4 font-semibold hover:bg-surface-2">
                Pridať fotky ({fotky.length})
                <input type="file" accept="image/*" multiple className="sr-only" onChange={async (e) => { try { const nove = await Promise.all(Array.from(e.target.files ?? []).slice(0, 6).map((x) => zmensiObrazok(x, 480, 0.6))); setFotky((p) => [...p, ...nove].slice(0, 6)) } catch (err) { setChyba((err as Error).message) } }} />
              </label>
              <p className="mt-1 text-sm text-muted">Najviac 6 fotiek, zmenšia sa a uložia len v prehliadači.</p>
            </div>
          </>
        )}
        {typ === 'dodatok' && (
          <>
            <Pole label="Nové nájomné (€ mesačne)" inputMode="decimal" value={f.novyNajom} onChange={n('novyNajom')} />
            <Pole label="Platí od" type="date" value={f.odDatum} onChange={n('odDatum')} />
            <TextovePole label="Dôvod (nepovinné)" rows={2} value={f.dovod} onChange={n('dovod')} placeholder="Napr. inflácia, nové vybavenie" />
          </>
        )}
        {typ === 'vypoved' && (
          <>
            <TextovePole label="Dôvod výpovede" rows={3} value={f.dovod} onChange={n('dovod')} napoveda="Prenajímateľ môže dať výpoveď len z dôvodov podľa zákona. Overte s advokátom." />
            <Pole label="Výpovedná lehota (mesiace)" inputMode="numeric" value={f.lehota} onChange={n('lehota')} />
            <Pole label="Dátum doručenia" type="date" value={f.datumDorucenia} onChange={n('datumDorucenia')} />
          </>
        )}
        {typ === 'vratenie-zabezpeky' && (
          <>
            <Pole label="Zložená zábezpeka (€)" inputMode="decimal" value={f.zabezpeka} onChange={n('zabezpeka')} />
            <Pole label="Započítané (€)" inputMode="decimal" value={f.zapocitane} onChange={n('zapocitane')} napoveda="Nedoplatky alebo škody nad bežné opotrebenie." />
            <Pole label="Dôvod započítania" value={f.dovodZapoctu} onChange={n('dovodZapoctu')} />
            <Pole label="Dátum vrátenia" type="date" value={f.datum} onChange={n('datum')} />
          </>
        )}
        {chyba && <p role="alert" className="text-sm font-medium text-err-ink">{chyba}</p>}
      </form>
    </Dialog>
  )
}
