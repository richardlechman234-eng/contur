import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CalendarCheck } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { zalohySpolu } from '../../data/selektory'
import { dnes, teraz } from '../../domain/datumy'
import { eur, datum, datumCas } from '../../domain/format'
import { noveId } from '../../domain/id'
import { VerejneRozlozenie } from '../../components/layout/VerejneRozlozenie'
import { Karta } from '../../components/ui/Karta'
import { Pole } from '../../components/ui/Pole'
import { Tlacidlo, triedyTlacidla } from '../../components/ui/Button'
import { Prazdne, Upozornenie } from '../../components/ui/Stavy'
import { FotkaZastupna } from '../../components/FotkaZastupna'

export default function VerejnyByt() {
  const { id } = useParams()
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const byt = db.byty.find((b) => b.id === id)
  const [termin, setTermin] = useState('')
  const [f, setF] = useState({ meno: '', email: '', telefon: '' })
  const [chyby, setChyby] = useState<Record<string, string>>({})
  const [hotovo, setHotovo] = useState<string | null>(null)

  if (!byt || !byt.inzerat?.aktivny)
    return <VerejneRozlozenie><div className="mx-auto max-w-lg px-4 py-10"><Prazdne nadpis="Byt nie je v ponuke" text="Inzerát už nie je aktívny alebo odkaz nie je správny." /></div></VerejneRozlozenie>

  const inz = byt.inzerat
  const volne = db.terminy.filter((t) => t.bytId === byt.id && !t.uchadzacId && t.zaciatok.slice(0, 10) >= dnes()).sort((a, b) => a.zaciatok.localeCompare(b.zaciatok))

  const rezervuj = () => {
    const ch: Record<string, string> = {}
    if (!termin) ch.termin = 'Vyberte termín.'
    if (f.meno.trim().length < 3) ch.meno = 'Zadajte meno.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) ch.email = 'Zadajte platný e-mail.'
    if (f.telefon.replace(/\D/g, '').length < 9) ch.telefon = 'Zadajte telefón.'
    setChyby(ch)
    if (Object.keys(ch).length) return
    const t = volne.find((x) => x.id === termin)
    if (!t) return setChyby({ termin: 'Termín medzitým obsadil niekto iný. Vyberte iný.' })
    zmen((d) => {
      const uid = noveId('u-')
      d.uchadzaci.push({ id: uid, bytId: byt.id, meno: f.meno.trim(), email: f.email.trim(), telefon: f.telefon.trim(), zdroj: 'Iné', poznamka: 'Termín si vybral cez verejnú stránku bytu.', stav: 'obhliadka', vytvorene: teraz(), terminId: t.id })
      d.terminy.find((x) => x.id === t.id)!.uchadzacId = uid
    }, { aktivita: `Záujemca ${f.meno.trim()} si rezervoval obhliadku`, kto: 'Verejná stránka bytu', vratitelne: false })
    setHotovo(t.zaciatok)
  }

  return (
    <VerejneRozlozenie>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
        <header>
          <p className="text-muted">{byt.mesto}</p>
          <h1 className="mt-1 text-[28px] leading-tight font-extrabold sm:text-4xl">{inz.nadpis}</h1>
        </header>
        <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0" aria-label="Fotky">
          {inz.fotky.map((f, i) => <li key={i} className="w-64 shrink-0 snap-start sm:w-auto"><FotkaZastupna popis={f} /></li>)}
        </ul>
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[['Nájom', eur(byt.najom, 0)], ['Energie a služby', `cca ${eur(inz.energieOdhad || zalohySpolu(byt.zalohy), 0)}`], ['Zábezpeka', eur(inz.zabezpeka, 0)], ['Voľný od', datum(inz.dostupnyOd)], ['Výmera', `${byt.vymera} m²`], ['Izby', String(byt.izby)], ['Poschodie', String(byt.poschodie)], ['Energetická trieda', byt.energetickaTrieda || '—']].map(([k, v]) => (
                <Karta key={k} className="p-3"><dt className="text-sm text-muted">{k}</dt><dd className="num font-bold">{v}</dd></Karta>
              ))}
            </dl>
            <p className="text-[17px] leading-relaxed">{inz.popis}</p>
            <p className="text-[15px] text-muted">{inz.zvierata === 'ano' ? 'Domáce zvieratá vítané.' : inz.zvierata === 'nie' ? 'Bez domácich zvierat.' : 'Domáce zvieratá po dohode.'} {inz.fajcenie === 'nie' ? 'Nefajčiarsky byt.' : ''}</p>
            <Karta className="p-4">
              <h2 className="font-bold">Byt sa vám páči?</h2>
              <p className="mt-1 text-[15px] text-muted">Po obhliadke vyplňte krátku prihlášku. Netreba rodné číslo ani kópiu dokladu.</p>
              <Link to={`/prihlaska/${byt.id}`} className={triedyTlacidla('secondary', 'md', 'mt-3')}>Vyplniť prihlášku</Link>
            </Karta>
          </div>

          <aside aria-labelledby="obhliadka-h">
            <Karta className="space-y-4 p-4 sm:p-5 lg:sticky lg:top-6">
              <h2 id="obhliadka-h" className="text-xl font-bold">Obhliadka</h2>
              {hotovo ? (
                <div role="status" className="space-y-2">
                  <p className="flex items-center gap-2 font-semibold text-ok-ink"><CalendarCheck size={20} aria-hidden /> Termín je rezervovaný</p>
                  <p>{datumCas(hotovo)}, {byt.adresa.split(',')[0]}, {byt.mesto}. Prenajímateľ vás bude kontaktovať.</p>
                </div>
              ) : volne.length === 0 ? (
                <p className="text-muted">Momentálne nie sú voľné termíny. Napíšte prenajímateľovi cez inzerát.</p>
              ) : (
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); rezervuj() }}>
                  <fieldset>
                    <legend className="mb-2 text-[15px] font-semibold">Vyberte termín</legend>
                    <div className="grid gap-2">
                      {volne.map((t) => (
                        <label key={t.id} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[12px] border px-3 ${termin === t.id ? 'border-accent bg-accent-soft' : 'border-line-strong'}`}>
                          <input type="radio" name="termin" value={t.id} checked={termin === t.id} onChange={() => setTermin(t.id)} className="size-5 accent-[var(--accent)]" />
                          <span className="num font-medium">{datumCas(t.zaciatok)}</span>
                        </label>
                      ))}
                    </div>
                    {chyby.termin && <p role="alert" className="mt-1 text-sm text-err-ink">{chyby.termin}</p>}
                  </fieldset>
                  <Pole label="Meno a priezvisko" required autoComplete="name" value={f.meno} onChange={(e) => setF({ ...f, meno: e.target.value })} chyba={chyby.meno} />
                  <Pole label="E-mail" required type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} chyba={chyby.email} />
                  <Pole label="Telefón" required type="tel" autoComplete="tel" value={f.telefon} onChange={(e) => setF({ ...f, telefon: e.target.value })} chyba={chyby.telefon} />
                  <p className="text-sm text-muted">Údaje dostane len prenajímateľ, aby vás mohol kontaktovať. <Link to="/pravne/sukromie" className="underline">Ochrana údajov</Link></p>
                  <Tlacidlo type="submit" plnaSirka velkost="lg">Rezervovať obhliadku</Tlacidlo>
                </form>
              )}
              <Upozornenie ton="info" className="text-sm">Demo: rezervácia sa uloží len vo vašom prehliadači.</Upozornenie>
            </Karta>
          </aside>
        </div>
      </div>
    </VerejneRozlozenie>
  )
}
