import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CircleCheck } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { teraz } from '../../domain/datumy'
import { cislo } from '../../domain/format'
import { noveId } from '../../domain/id'
import type { Prihlaska } from '../../domain/typy'
import { VerejneRozlozenie } from '../../components/layout/VerejneRozlozenie'
import { Karta } from '../../components/ui/Karta'
import { Pole, TextovePole, Vyber, Zaskrtavatko } from '../../components/ui/Pole'
import { Tlacidlo } from '../../components/ui/Button'
import { Prazdne } from '../../components/ui/Stavy'

export default function PrihlaskaFormular() {
  const { id } = useParams()
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const byt = db.byty.find((b) => b.id === id)
  const [f, setF] = useState({ meno: '', email: '', telefon: '', datumNarodenia: '', pocetOsob: '1', zvierata: '', fajciar: 'nie', zamestnavatel: '', cistyPrijem: '', predchadzajuceByvanie: '', kontaktPredoslehoPrenajimatela: '', nastahovanie: '', poznamka: '', suhlasGdpr: false })
  const [chyby, setChyby] = useState<Record<string, string>>({})
  const [odoslane, setOdoslane] = useState(false)
  const n = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })

  if (!byt) return <VerejneRozlozenie><div className="mx-auto max-w-lg px-4 py-10"><Prazdne nadpis="Prihláška nie je dostupná" text="Odkaz nie je správny." /></div></VerejneRozlozenie>

  const odosli = () => {
    const ch: Record<string, string> = {}
    if (f.meno.trim().split(/\s+/).length < 2) ch.meno = 'Zadajte meno a priezvisko.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) ch.email = 'Zadajte platný e-mail.'
    if (f.telefon.replace(/\D/g, '').length < 9) ch.telefon = 'Zadajte telefón.'
    if (!f.datumNarodenia) ch.datumNarodenia = 'Zadajte dátum narodenia.'
    if (!(cislo(f.pocetOsob) >= 1)) ch.pocetOsob = 'Aspoň 1 osoba.'
    if (!(cislo(f.cistyPrijem) > 0)) ch.cistyPrijem = 'Zadajte čistý mesačný príjem domácnosti.'
    if (!f.nastahovanie) ch.nastahovanie = 'Zadajte, odkedy chcete bývať.'
    if (!f.suhlasGdpr) ch.suhlasGdpr = 'Bez súhlasu nemôžeme prihlášku spracovať.'
    setChyby(ch)
    if (Object.keys(ch).length) {
      document.getElementById('chyby-prihlasky')?.focus()
      return
    }
    const prihlaska: Prihlaska = {
      datumNarodenia: f.datumNarodenia,
      pocetOsob: cislo(f.pocetOsob),
      zvierata: f.zvierata.trim() || 'Nie',
      fajciar: f.fajciar === 'ano',
      zamestnavatel: f.zamestnavatel.trim(),
      cistyPrijem: cislo(f.cistyPrijem),
      predchadzajuceByvanie: f.predchadzajuceByvanie.trim(),
      kontaktPredoslehoPrenajimatela: f.kontaktPredoslehoPrenajimatela.trim(),
      nastahovanie: f.nastahovanie,
      poznamka: f.poznamka.trim(),
      suhlasGdpr: true,
      odoslane: teraz(),
    }
    zmen((d) => {
      const existuje = d.uchadzaci.find((u) => u.bytId === byt.id && u.email.toLowerCase() === f.email.trim().toLowerCase())
      if (existuje) {
        existuje.prihlaska = prihlaska
        existuje.stav = 'prihlaska'
      } else {
        d.uchadzaci.push({ id: noveId('u-'), bytId: byt.id, meno: f.meno.trim(), email: f.email.trim(), telefon: f.telefon.trim(), zdroj: 'Iné', poznamka: '', stav: 'prihlaska', vytvorene: teraz(), prihlaska })
      }
    }, { aktivita: `Prišla prihláška od ${f.meno.trim()}`, kto: 'Verejný formulár', vratitelne: false })
    setOdoslane(true)
    window.scrollTo(0, 0)
  }

  const pocetChyb = Object.keys(chyby).length

  return (
    <VerejneRozlozenie>
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
        <h1 className="text-[28px] leading-tight font-extrabold">Prihláška na nájom</h1>
        <p className="mt-1 text-muted">{byt.nazov}, {byt.mesto}</p>
        {odoslane ? (
          <Karta className="mt-6 p-5" role="status">
            <p className="flex items-center gap-2 text-lg font-bold text-ok-ink"><CircleCheck size={22} aria-hidden /> Prihláška je odoslaná</p>
            <p className="mt-2">Ďakujeme. Prenajímateľ sa vám ozve. Ak vás nevyberie, vaše údaje sa automaticky vymažú najneskôr o 6 mesiacov.</p>
            <Link to={`/byt/${byt.id}`} className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent-ink underline">Späť na byt</Link>
          </Karta>
        ) : (
          <form noValidate className="mt-6 space-y-6" onSubmit={(e) => { e.preventDefault(); odosli() }}>
            {pocetChyb > 0 && <div id="chyby-prihlasky" tabIndex={-1} role="alert" className="rounded-[12px] border border-err/30 bg-err-soft p-3 font-semibold text-err-ink">Skontrolujte {pocetChyb} {pocetChyb === 1 ? 'pole' : pocetChyb < 5 ? 'polia' : 'polí'} označené nižšie.</div>}
            <Karta className="space-y-4 p-4 sm:p-5">
              <h2 className="font-bold">O vás</h2>
              <Pole label="Meno a priezvisko" required autoComplete="name" value={f.meno} onChange={n('meno')} chyba={chyby.meno} />
              <Pole label="Dátum narodenia" required type="date" value={f.datumNarodenia} onChange={n('datumNarodenia')} chyba={chyby.datumNarodenia} napoveda="Rodné číslo ani kópiu občianskeho preukazu nepotrebujeme. Totožnosť sa overí osobne pri podpise." />
              <Pole label="E-mail" required type="email" autoComplete="email" value={f.email} onChange={n('email')} chyba={chyby.email} />
              <Pole label="Telefón" required type="tel" autoComplete="tel" value={f.telefon} onChange={n('telefon')} chyba={chyby.telefon} />
            </Karta>
            <Karta className="space-y-4 p-4 sm:p-5">
              <h2 className="font-bold">Domácnosť</h2>
              <Pole label="Počet osôb" required inputMode="numeric" value={f.pocetOsob} onChange={n('pocetOsob')} chyba={chyby.pocetOsob} />
              <Pole label="Domáce zvieratá" value={f.zvierata} onChange={n('zvierata')} placeholder="Nie, alebo napr. mačka" />
              <Vyber label="Fajčíte?" value={f.fajciar} onChange={n('fajciar')}><option value="nie">Nie</option><option value="ano">Áno</option></Vyber>
              <Pole label="Dátum nasťahovania" required type="date" value={f.nastahovanie} onChange={n('nastahovanie')} chyba={chyby.nastahovanie} />
            </Karta>
            <Karta className="space-y-4 p-4 sm:p-5">
              <h2 className="font-bold">Príjem a bývanie</h2>
              <Pole label="Zamestnávateľ alebo podnikanie" value={f.zamestnavatel} onChange={n('zamestnavatel')} />
              <Pole label="Čistý mesačný príjem domácnosti (€)" required inputMode="decimal" value={f.cistyPrijem} onChange={n('cistyPrijem')} chyba={chyby.cistyPrijem} />
              <Pole label="Kde bývate teraz" value={f.predchadzajuceByvanie} onChange={n('predchadzajuceByvanie')} placeholder="Napr. nájom 2 roky, u rodičov" />
              <Pole label="Kontakt na predošlého prenajímateľa (nepovinné)" value={f.kontaktPredoslehoPrenajimatela} onChange={n('kontaktPredoslehoPrenajimatela')} />
              <TextovePole label="Čo by mal prenajímateľ vedieť (nepovinné)" rows={3} value={f.poznamka} onChange={n('poznamka')} />
            </Karta>
            <div>
              <Zaskrtavatko
                checked={f.suhlasGdpr}
                onChange={(e) => setF({ ...f, suhlasGdpr: e.target.checked })}
                label="Súhlasím so spracúvaním osobných údajov na účel výberu nájomcu."
                popis={<>Údaje dostane len prenajímateľ. Ak vás nevyberie, vymažú sa do 6 mesiacov. <Link to="/pravne/sukromie" className="inline-flex min-h-11 items-center font-semibold underline" target="_blank">Informácie o spracúvaní údajov</Link></>}
              />
              {chyby.suhlasGdpr && <p role="alert" className="text-sm font-medium text-err-ink">{chyby.suhlasGdpr}</p>}
            </div>
            <Tlacidlo type="submit" plnaSirka velkost="lg">Odoslať prihlášku</Tlacidlo>
          </form>
        )}
      </div>
    </VerejneRozlozenie>
  )
}
