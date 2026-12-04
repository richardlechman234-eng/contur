import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ExternalLink, Check, X } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { zalohySpolu } from '../../data/selektory'
import { sablona } from '../../data/texty'
import { dnes, teraz, pridajMesiace } from '../../domain/datumy'
import { eur, datum, percento } from '../../domain/format'
import { noveId } from '../../domain/id'
import { pomerNajmuKPrijmu } from '../../domain/vypocty/pomerPrijmu'
import type { Preverenie, Uchadzac } from '../../domain/typy'
import { vyplnSablonu } from '../../sablony/spravy'
import { PRAVNE } from '../../config/pravne'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Stitok } from '../../components/ui/Stitok'
import { Vyber, Zaskrtavatko, TextovePole } from '../../components/ui/Pole'
import { Prazdne, Upozornenie } from '../../components/ui/Stavy'
import { Dialog } from '../../components/ui/Dialog'
import { TlacidloKopirovat } from '../../components/ui/Kopirovat'
import { odkazAplikacie } from '../../data/texty'
import { Vysvetlivka } from '../../components/ui/Vysvetlivka'

const PREVERENIE_PRAZDNE: Preverenie = {
  referencia: false,
  potvrdenieOPrijme: false,
  registerUpadcov: false,
  registerExekucii: false,
  osobneOverenie: false,
  poznamka: '',
}
const POLOZKY_PREVERENIA: { k: keyof Omit<Preverenie, 'poznamka'>; n: string; p?: string }[] = [
  {
    k: 'referencia',
    n: 'Referencia od predošlého prenajímateľa',
    p: 'Zavolajte na uvedený kontakt.',
  },
  {
    k: 'potvrdenieOPrijme',
    n: 'Potvrdenie o príjme',
    p: 'Výplatná páska alebo potvrdenie od zamestnávateľa.',
  },
  { k: 'registerUpadcov', n: 'Kontrola v Registri úpadcov' },
  { k: 'registerExekucii', n: 'Kontrola v registri exekúcií' },
  {
    k: 'osobneOverenie',
    n: 'Totožnosť overená osobne',
    p: 'Pri podpise zmluvy, bez kopírovania dokladu.',
  },
]

export default function Prihlasky() {
  const db = useDb((s) => s.db)
  const [params, setParams] = useSearchParams()
  const zvyrazneny = params.get('u')
  const bytId =
    params.get('byt') ??
    db.uchadzaci.find((u) => u.id === zvyrazneny)?.bytId ??
    db.byty.find((b) => db.uchadzaci.some((u) => u.bytId === b.id && u.prihlaska))?.id ??
    db.byty[0]?.id ??
    ''
  const byt = db.byty.find((b) => b.id === bytId)
  const [zamietnut, setZamietnut] = useState<Uchadzac | null>(null)
  const navigate = useNavigate()
  const prihlasky = db.uchadzaci.filter(
    (u) => u.bytId === bytId && u.prihlaska && u.stav !== 'zamietnuty',
  )
  const zamietnuti = db.uchadzaci.filter((u) => u.bytId === bytId && u.stav === 'zamietnuty')
  const naklady = byt ? byt.najom + zalohySpolu(byt.zalohy) : 0

  return (
    <div className="space-y-6">
      <Hlavicka nadpis="Prihlášky" popis="Porovnajte uchádzačov vedľa seba a preverte ich." />
      <div className="grid gap-3 sm:grid-cols-[minmax(0,24rem)_1fr] sm:items-end">
        <Vyber
          label="Byt"
          value={bytId}
          onChange={(e) => setParams({ byt: e.target.value }, { replace: true })}
        >
          {db.byty.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nazov}
            </option>
          ))}
        </Vyber>
        <div className="flex flex-wrap items-center gap-2">
          <TlacidloKopirovat text={odkazAplikacie(`/prihlaska/${bytId}`)}>
            Kopírovať odkaz na prihlášku
          </TlacidloKopirovat>
        </div>
      </div>

      {prihlasky.length === 0 ? (
        <Prazdne
          nadpis="Zatiaľ žiadne prihlášky"
          text="Pošlite záujemcom po obhliadke odkaz na prihlášku."
        />
      ) : (
        <div
          className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
          role="region"
          aria-label="Porovnanie uchádzačov"
          tabIndex={0}
        >
          <ul className="flex snap-x gap-3 sm:grid sm:grid-cols-2 xl:grid-cols-3">
            {prihlasky.map((u) => {
              const p = u.prihlaska!
              const pomer = pomerNajmuKPrijmu(naklady, p.cistyPrijem)
              const pr = u.preverenie ?? PREVERENIE_PRAZDNE
              const hotovo = POLOZKY_PREVERENIA.filter((x) => pr[x.k]).length
              return (
                <li
                  key={u.id}
                  className="w-[85vw] max-w-sm shrink-0 snap-start sm:w-auto sm:max-w-none"
                >
                  <Karta
                    className={`h-full space-y-4 p-4 ${zvyrazneny === u.id ? 'border-accent ring-2 ring-accent/30' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-bold">{u.meno}</h2>
                        <p className="text-sm text-muted">
                          Prihláška {datum(p.odoslane)} · {u.zdroj}
                        </p>
                      </div>
                      {u.stav === 'vybrany' && <Stitok ton="ok">Vybraný</Stitok>}
                    </div>
                    <div
                      className={`rounded-[12px] p-3 ${pomer.uroven === 'zelena' ? 'bg-ok-soft text-ok-ink' : pomer.uroven === 'jantarova' ? 'bg-warn-soft text-warn-ink' : 'bg-err-soft text-err-ink'}`}
                    >
                      <p className="text-sm font-semibold">Nájom k príjmu<Vysvetlivka pojem="pomer" /></p>
                      <p className="num text-2xl font-extrabold">
                        {Number.isFinite(pomer.pomer) ? percento(pomer.pomer, 0) : '—'}
                      </p>
                      <p className="text-sm">
                        {eur(naklady, 0)} z {eur(p.cistyPrijem, 0)} čistého príjmu ·{' '}
                        {pomer.uroven === 'zelena'
                          ? 'do 33 %, v poriadku'
                          : pomer.uroven === 'jantarova'
                            ? '33–45 %, zvážte'
                            : 'nad 45 %, riziko'}
                      </p>
                    </div>
                    <dl className="space-y-1.5 text-base">
                      {[
                        ['Počet osôb', String(p.pocetOsob)],
                        ['Zvieratá', p.zvierata || 'Nie'],
                        ['Fajčiar', p.fajciar ? 'Áno' : 'Nie'],
                        ['Zamestnávateľ', p.zamestnavatel],
                        ['Doterajšie bývanie', p.predchadzajuceByvanie],
                        ['Predošlý prenajímateľ', p.kontaktPredoslehoPrenajimatela || '—'],
                        ['Nasťahovanie', datum(p.nastahovanie)],
                        ['Dátum narodenia', datum(p.datumNarodenia)],
                      ].map(([k, v]) => (
                        <div
                          key={k}
                          className="flex justify-between gap-3 border-b border-line pb-1.5"
                        >
                          <dt className="text-muted">{k}</dt>
                          <dd className="text-right font-medium">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    {p.poznamka && <p className="text-base italic">„{p.poznamka}“</p>}
                    <details>
                      <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                        Preverenie ({hotovo}/{POLOZKY_PREVERENIA.length})
                      </summary>
                      <Preverovanie u={u} />
                    </details>
                    {u.stav !== 'vybrany' && (
                      <div className="flex gap-2">
                        <Tlacidlo varianta="secondary" className="flex-1" ikona={<Check size={18} />}
                          onClick={() => navigate(`/app/zmluvy/nova?uchadzac=${u.id}`)}
                        >
                          Schváliť
                        </Tlacidlo>
                        <Tlacidlo
                          varianta="danger"
                          className="flex-1"
                          ikona={<X size={18} />}
                          onClick={() => setZamietnut(u)}
                        >
                          Zamietnuť
                        </Tlacidlo>
                      </div>
                    )}
                  </Karta>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {zamietnuti.length > 0 && (
        <Sekcia nadpis="Zamietnutí uchádzači">
          <Karta>
            <ul className="divide-y divide-line">
              {zamietnuti.map((u) => (
                <li
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                >
                  <span className="font-medium">{u.meno}</span>
                  <span className="text-sm text-muted">
                    Údaje sa automaticky vymažú{' '}
                    {datum(
                      pridajMesiace(
                        u.zamietnutyDna ?? dnes(),
                        PRAVNE.vymazatNeuspesnychUchadzacovPoMesiacoch,
                      ),
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Karta>
          <p className="text-sm text-muted">
            Údaje neúspešných uchádzačov uchovávame najviac{' '}
            {PRAVNE.vymazatNeuspesnychUchadzacovPoMesiacoch} mesiacov, potom ich Nájomko sám vymaže.
          </p>
        </Sekcia>
      )}

      {zamietnut && <Zamietnutie u={zamietnut} zavri={() => setZamietnut(null)} />}
    </div>
  )
}

function Preverovanie({ u }: { u: Uchadzac }) {
  const zmen = useDb((s) => s.zmen)
  const pr = u.preverenie ?? PREVERENIE_PRAZDNE
  const nastav = (zmena: Partial<Preverenie>) =>
    zmen(
      (d) => {
        const x = d.uchadzaci.find((y) => y.id === u.id)!
        x.preverenie = { ...pr, ...zmena }
      },
      { vratitelne: false },
    )
  return (
    <div className="space-y-1 pt-2">
      {POLOZKY_PREVERENIA.map((x) => (
        <Zaskrtavatko
          key={x.k}
          label={x.n}
          popis={x.p}
          checked={pr[x.k]}
          onChange={(e) => nastav({ [x.k]: e.target.checked })}
        />
      ))}
      <ul className="space-y-1 py-2 text-base">
        {PRAVNE.verejneRegistre.map((r) => (
          <li key={r.url}>
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent-ink underline underline-offset-4"
            >
              {r.nazov} <ExternalLink size={14} aria-hidden />
              <span className="sr-only">(otvorí sa v novom okne)</span>
            </a>
          </li>
        ))}
      </ul>
      <Upozornenie ton="info" className="text-sm">
        Demo: Nájomko sa do registrov nepripája. Výsledok kontroly zaškrtnete ručne.
      </Upozornenie>
      <TextovePole
        label="Poznámka k prevereniu"
        rows={2}
        defaultValue={pr.poznamka}
        onBlur={(e) => e.target.value !== pr.poznamka && nastav({ poznamka: e.target.value })}
      />
    </div>
  )
}

function Zamietnutie({ u, zavri }: { u: Uchadzac; zavri: () => void }) {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const byt = db.byty.find((b) => b.id === u.bytId)
  const [text, setText] = useState(() =>
    vyplnSablonu(sablona(db, 'odmietnutie'), {
      byt: byt?.nazov ?? '',
      prenajimatel: db.prenajimatel.meno,
    }),
  )
  return (
    <Dialog
      otvoreny
      zatvor={zavri}
      nadpis={`Zamietnuť: ${u.meno}`}
      paticka={
        <>
          <Tlacidlo varianta="secondary" onClick={zavri}>
            Zrušiť
          </Tlacidlo>
          <Tlacidlo
            varianta="danger"
            onClick={() => {
              zmen(
                (d) => {
                  const x = d.uchadzaci.find((y) => y.id === u.id)!
                  x.stav = 'zamietnuty'
                  x.zamietnutyDna = dnes()
                  d.spravy.push({
                    id: noveId('s-'),
                    bytId: u.bytId,
                    vlakno: u.id,
                    od: 'prenajimatel',
                    text,
                    cas: teraz(),
                  })
                },
                {
                  aktivita: `Zamietol uchádzača ${u.meno}`,
                  toast: `${u.meno} dostane zdvorilú odpoveď.`,
                },
              )
              zavri()
            }}
          >
            Zamietnuť a odoslať
          </Tlacidlo>
        </>
      }
    >
      <TextovePole
        label="Zdvorilá odpoveď"
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <p className="mt-3 text-sm text-muted">
        Údaje uchádzača sa automaticky vymažú o {PRAVNE.vymazatNeuspesnychUchadzacovPoMesiacoch}{' '}
        mesiacov.
      </p>
    </Dialog>
  )
}
