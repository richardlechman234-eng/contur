import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useDb } from '../../store/databaza'
import { PRAVNE, type TypNajmu } from '../../config/pravne'
import { dnes, pridajMesiace, teraz, rozdielDni } from '../../domain/datumy'
import { eur, cislo } from '../../domain/format'
import { noveId } from '../../domain/id'
import { NAZVY_ZALOH, type TypZalohy, type Zmluva } from '../../domain/typy'
import { textZmluvy } from '../../sablony/dokumenty'
import { Hlavicka, Karta } from '../../components/ui/Karta'
import { Tlacidlo } from '../../components/ui/Button'
import { Pole, TextovePole, Vyber } from '../../components/ui/Pole'
import { Upozornenie } from '../../components/ui/Stavy'
import { TextClankov } from '../../components/Dokument'
import { Vysvetlivka } from '../../components/ui/Vysvetlivka'

const KROKY = [
  'Typ nájmu',
  'Strany a byt',
  'Doba nájmu',
  'Nájom a zálohy',
  'Zábezpeka',
  'Pravidlá',
  'Náhľad',
]
const TYPY_ZALOH: TypZalohy[] = ['sluzby', 'elektrina', 'plyn', 'voda', 'teplo']

export default function SprievodcaZmluvou() {
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const u = db.uchadzaci.find((x) => x.id === params.get('uchadzac'))
  const bytPredvolene =
    u?.bytId ??
    params.get('byt') ??
    db.byty.find((b) => !db.najomnici.some((n) => n.bytId === b.id && n.aktivny))?.id ??
    db.byty[0]?.id ??
    ''
  const byt0 = db.byty.find((b) => b.id === bytPredvolene)
  const den = useMemo(() => dnes(), [])

  const [krok, setKrok] = useState(0)
  const [chyby, setChyby] = useState<Record<string, string>>({})
  const [f, setF] = useState({
    typ: 'oz' as TypNajmu,
    bytId: bytPredvolene,
    meno: u?.meno ?? '',
    datumNarodenia: u?.prihlaska?.datumNarodenia ?? '',
    email: u?.email ?? '',
    telefon: u?.telefon ?? '',
    pocetOsob: String(u?.prihlaska?.pocetOsob ?? 1),
    od: u?.prihlaska?.nastahovanie ?? den,
    urcita: true,
    do: pridajMesiace(u?.prihlaska?.nastahovanie ?? den, 12),
    najom: String(byt0?.najom ?? ''),
    zalohy: Object.fromEntries(TYPY_ZALOH.map((t) => [t, String(byt0?.zalohy[t] ?? '')])) as Record<
      TypZalohy,
      string
    >,
    splatnostDen: '10',
    zabezpeka: String((byt0?.najom ?? 0) * 2),
    zvierata:
      u?.prihlaska?.zvierata && u.prihlaska.zvierata !== 'Nie'
        ? `Nájomca môže v byte chovať: ${u.prihlaska.zvierata}. Škody spôsobené zvieraťom hradí nájomca.`
        : 'Chov domácich zvierat len s písomným súhlasom prenajímateľa.',
    fajcenie: 'Fajčenie v byte a na balkóne nie je dovolené.',
    udrzba:
      'Drobné opravy a bežnú údržbu do 50 € hradí nájomca. Väčšie opravy hradí prenajímateľ, nájomca ich bez zbytočného odkladu oznámi.',
    ukoncenie:
      'Nájom možno ukončiť dohodou alebo výpoveďou z dôvodov podľa zákona. Výpovedná lehota je 3 mesiace.',
    dojednania: '',
  })
  const nastav = (k: string, v: unknown) => setF((x) => ({ ...x, [k]: v }))

  const strop = PRAVNE.typyNajmu[f.typ].stropZabezpekyMesiacov
  const najom = cislo(f.najom)
  const zabezpeka = cislo(f.zabezpeka)
  const zalohyCisla = Object.fromEntries(
    TYPY_ZALOH.map((t) => [t, cislo(f.zalohy[t]) || 0]).filter(([, v]) => (v as number) > 0),
  ) as Partial<Record<TypZalohy, number>>

  const zmluva: Zmluva = {
    id: 'navrh',
    typ: f.typ,
    bytId: f.bytId,
    najomnikMeno: f.meno.trim(),
    najomnikEmail: f.email.trim(),
    najomnikTelefon: f.telefon.trim(),
    najomnikDatumNarodenia: f.datumNarodenia,
    uchadzacId: u?.id,
    od: f.od,
    do: f.urcita ? f.do : undefined,
    najom: najom || 0,
    zalohy: zalohyCisla,
    splatnostDen: Math.min(28, Math.max(1, Math.round(cislo(f.splatnostDen) || 10))),
    zabezpeka: zabezpeka || 0,
    zabezpekaZlozena: f.od,
    pocetOsob: Math.max(1, Math.round(cislo(f.pocetOsob) || 1)),
    vypovednaLehota: 3,
    drobneOpravyDo: 50,
    zvierata: f.zvierata,
    fajcenie: f.fajcenie,
    udrzba: f.udrzba,
    ukoncenie: f.ukoncenie,
    dojednania: f.dojednania,
    stav: 'navrh',
    podpisy: [],
    vytvorene: teraz(),
  }

  const over = (): boolean => {
    const ch: Record<string, string> = {}
    if (krok === 1) {
      if (!f.bytId) ch.bytId = 'Vyberte byt.'
      if (f.meno.trim().split(/\s+/).length < 2) ch.meno = 'Zadajte meno a priezvisko nájomcu.'
      if (!f.datumNarodenia) ch.datumNarodenia = 'Zadajte dátum narodenia.'
      if (!/^\S+@\S+\.\S+$/.test(f.email)) ch.email = 'Zadajte platný e-mail.'
      if (f.telefon.replace(/\D/g, '').length < 9) ch.telefon = 'Zadajte telefón.'
    }
    if (krok === 2) {
      if (!f.od) ch.od = 'Zadajte začiatok nájmu.'
      if (f.urcita && (!f.do || f.do <= f.od)) ch.do = 'Koniec musí byť po začiatku.'
      if (f.typ === 'kratkodoby') {
        if (!f.urcita) ch.do = 'Krátkodobý nájom sa uzatvára na dobu určitú.'
        else if (rozdielDni(f.od, f.do) > PRAVNE.typyNajmu.kratkodoby.maxDobaRokov * 366)
          ch.do = `Krátkodobý nájom môže trvať najviac ${PRAVNE.typyNajmu.kratkodoby.maxDobaRokov} roky (overiť).`
      }
    }
    if (krok === 3) {
      if (!(najom > 0)) ch.najom = 'Zadajte nájomné.'
      for (const t of TYPY_ZALOH)
        if (f.zalohy[t] && Number.isNaN(cislo(f.zalohy[t]))) ch[`z-${t}`] = 'Zadajte číslo.'
      const d = cislo(f.splatnostDen)
      if (!(d >= 1 && d <= 28)) ch.splatnostDen = 'Deň splatnosti 1 až 28.'
    }
    if (krok === 4 && (Number.isNaN(zabezpeka) || zabezpeka < 0))
      ch.zabezpeka = 'Zadajte sumu zábezpeky (aj 0).'
    setChyby(ch)
    return Object.keys(ch).length === 0
  }

  const dalej = () => {
    if (!over()) return
    setKrok((k) => Math.min(KROKY.length - 1, k + 1))
    window.scrollTo(0, 0)
  }

  const uloz = () => {
    const id = noveId('z-')
    zmen(
      (d) => {
        d.zmluvy.push({ ...zmluva, id })
        d.dokumenty.push({
          id: noveId('d-'),
          typ: 'zmluva',
          nazov: `Nájomná zmluva – ${zmluva.najomnikMeno}`,
          bytId: zmluva.bytId,
          zmluvaId: id,
          vytvorene: teraz(),
          data: {},
          podpisy: [],
        })
      },
      {
        aktivita: `Vytvoril návrh nájomnej zmluvy pre ${zmluva.najomnikMeno}`,
        toast: 'Návrh zmluvy je uložený. Teraz ho môžete podpísať.',
      },
    )
    navigate(`/app/zmluvy/${id}`)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Hlavicka nadpis="Nová nájomná zmluva" popis={u ? `Pre uchádzača ${u.meno}` : undefined} />
      <ol className="mb-5 flex gap-1" aria-label="Kroky sprievodcu">
        {KROKY.map((k, i) => (
          <li
            key={k}
            className={`h-1.5 flex-1 rounded-full ${i <= krok ? 'bg-accent' : 'bg-line'}`}
            aria-current={i === krok ? 'step' : undefined}
          >
            <span className="sr-only">
              {k}
              {i < krok ? ' – hotovo' : ''}
            </span>
          </li>
        ))}
      </ol>
      <p className="mb-1 text-sm font-semibold text-muted">
        Krok {krok + 1} z {KROKY.length}
      </p>
      <h2 className="mb-4 text-xl font-bold">
        {KROKY[krok]}
        {krok === 3 && <Vysvetlivka pojem="zalohy" />}
        {krok === 4 && <Vysvetlivka pojem="zabezpeka" />}
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (krok < KROKY.length - 1) dalej()
          else uloz()
        }}
      >
        <Karta className="space-y-4 p-4 sm:p-5">
          {krok === 0 && (
            <fieldset className="space-y-3">
              <legend className="sr-only">Typ nájmu</legend>
              {(Object.keys(PRAVNE.typyNajmu) as TypNajmu[]).map((t) => (
                <label
                  key={t}
                  className={`flex cursor-pointer gap-3 rounded-[12px] border p-4 ${f.typ === t ? 'border-accent bg-accent-soft' : 'border-line-strong'}`}
                >
                  <input
                    type="radio"
                    name="typ"
                    value={t}
                    checked={f.typ === t}
                    onChange={() => nastav('typ', t)}
                    className="mt-1 size-5 accent-[var(--accent)]"
                  />
                  <span>
                    <span className="block font-semibold">{PRAVNE.typyNajmu[t].nazov}</span>
                    <span className="block text-sm text-muted">{PRAVNE.typyNajmu[t].predpis}</span>
                    <span className="mt-1 block text-sm">
                      {t === 'oz'
                        ? 'Bežný nájom na dlhšie obdobie, určitú aj neurčitú dobu.'
                        : 'Na dobu určitú, s jednoduchším ukončením. Vyžaduje splniť podmienky zákona (overiť).'}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          {krok === 1 && (
            <>
              <Vyber
                label="Byt"
                value={f.bytId}
                onChange={(e) => {
                  const b = db.byty.find((x) => x.id === e.target.value)
                  setF((x) => ({
                    ...x,
                    bytId: e.target.value,
                    najom: String(b?.najom ?? ''),
                    zalohy: Object.fromEntries(
                      TYPY_ZALOH.map((t) => [t, String(b?.zalohy[t] ?? '')]),
                    ) as Record<TypZalohy, string>,
                  }))
                }}
                chyba={chyby.bytId}
              >
                {db.byty.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nazov}
                  </option>
                ))}
              </Vyber>
              <Pole
                label="Meno a priezvisko nájomcu"
                required
                value={f.meno}
                onChange={(e) => nastav('meno', e.target.value)}
                chyba={chyby.meno}
                autoComplete="off"
              />
              <Pole
                label="Dátum narodenia"
                required
                type="date"
                value={f.datumNarodenia}
                onChange={(e) => nastav('datumNarodenia', e.target.value)}
                chyba={chyby.datumNarodenia}
                napoveda="Rodné číslo ani kópiu dokladu nepotrebujete. Totožnosť overíte osobne pri podpise."
              />
              <Pole
                label="E-mail"
                required
                type="email"
                value={f.email}
                onChange={(e) => nastav('email', e.target.value)}
                chyba={chyby.email}
              />
              <Pole
                label="Telefón"
                required
                type="tel"
                value={f.telefon}
                onChange={(e) => nastav('telefon', e.target.value)}
                chyba={chyby.telefon}
              />
              <Pole label="Počet osôb, ktoré budú byt užívať" inputMode="numeric" value={f.pocetOsob} onChange={(e) => nastav('pocetOsob', e.target.value)} />
            </>
          )}
          {krok === 2 && (
            <>
              <Pole
                label="Začiatok nájmu"
                type="date"
                value={f.od}
                onChange={(e) => nastav('od', e.target.value)}
                chyba={chyby.od}
              />
              <fieldset className="space-y-2">
                <legend className="mb-1 text-base font-semibold">Doba nájmu</legend>
                {[
                  { v: true, n: 'Na dobu určitú' },
                  { v: false, n: 'Na dobu neurčitú' },
                ].map((o) => (
                  <label
                    key={String(o.v)}
                    className="flex min-h-11 cursor-pointer items-center gap-3"
                  >
                    <input
                      type="radio"
                      name="doba"
                      checked={f.urcita === o.v}
                      onChange={() => nastav('urcita', o.v)}
                      className="size-5 accent-[var(--accent)]"
                    />{' '}
                    {o.n}
                  </label>
                ))}
              </fieldset>
              {f.urcita && (
                <Pole
                  label="Koniec nájmu"
                  type="date"
                  value={f.do}
                  min={f.od}
                  onChange={(e) => nastav('do', e.target.value)}
                  chyba={chyby.do}
                />
              )}
              {!f.urcita && chyby.do && (
                <p role="alert" className="text-sm text-err-ink">
                  {chyby.do}
                </p>
              )}
            </>
          )}
          {krok === 3 && (
            <>
              <Pole
                label="Nájomné mesačne (€)"
                required
                inputMode="decimal"
                value={f.najom}
                onChange={(e) => nastav('najom', e.target.value)}
                chyba={chyby.najom}
              />
              <div className="grid grid-cols-2 gap-3">
                {TYPY_ZALOH.map((t) => (
                  <Pole
                    key={t}
                    label={`Záloha: ${NAZVY_ZALOH[t].replace('Služby spojené s bývaním', 'služby')}`}
                    inputMode="decimal"
                    value={f.zalohy[t]}
                    onChange={(e) =>
                      setF((x) => ({ ...x, zalohy: { ...x.zalohy, [t]: e.target.value } }))
                    }
                    chyba={chyby[`z-${t}`]}
                    placeholder="0"
                  />
                ))}
              </div>
              <Pole
                label="Deň splatnosti v mesiaci"
                inputMode="numeric"
                value={f.splatnostDen}
                onChange={(e) => nastav('splatnostDen', e.target.value)}
                chyba={chyby.splatnostDen}
              />
              <p className="text-base">
                Spolu mesačne:{' '}
                <strong className="num">
                  {eur((najom || 0) + Object.values(zalohyCisla).reduce((s, v) => s + (v ?? 0), 0))}
                </strong>
              </p>
            </>
          )}
          {krok === 4 && (
            <>
              <Pole
                label="Zábezpeka (€)"
                inputMode="decimal"
                value={f.zabezpeka}
                onChange={(e) => nastav('zabezpeka', e.target.value)}
                chyba={chyby.zabezpeka}
              />
              {najom > 0 && zabezpeka > najom * strop ? (
                <Upozornenie ton="err">
                  Zábezpeka prevyšuje {strop}-násobok mesačného nájomného ({eur(najom * strop)}), čo
                  je predpokladaný zákonný strop pre tento typ nájmu. Znížte ju alebo to overte s
                  advokátom.
                </Upozornenie>
              ) : (
                <Upozornenie ton="info">
                  Predpokladaný zákonný strop pre tento typ nájmu: {strop}-násobok nájomného (
                  {najom > 0 ? eur(najom * strop) : '—'}). Hodnotu treba overiť (config/pravne.ts).
                </Upozornenie>
              )}
            </>
          )}
          {krok === 5 && (
            <>
              <TextovePole
                label="Domáce zvieratá"
                rows={2}
                value={f.zvierata}
                onChange={(e) => nastav('zvierata', e.target.value)}
              />
              <TextovePole
                label="Fajčenie"
                rows={2}
                value={f.fajcenie}
                onChange={(e) => nastav('fajcenie', e.target.value)}
              />
              <TextovePole
                label="Údržba a opravy"
                rows={3}
                value={f.udrzba}
                onChange={(e) => nastav('udrzba', e.target.value)}
              />
              <TextovePole
                label="Ukončenie nájmu"
                rows={3}
                value={f.ukoncenie}
                onChange={(e) => nastav('ukoncenie', e.target.value)}
              />
              <TextovePole
                label="Osobitné dojednania (nepovinné)"
                rows={3}
                value={f.dojednania}
                onChange={(e) => nastav('dojednania', e.target.value)}
                placeholder="Napr. parkovacie miesto, pivnica, internet…"
              />
            </>
          )}
          {krok === 6 && (
            <div className="rounded-[12px] border border-line bg-white p-4 text-base text-[#1B1F22]">
              <p className="mb-3 rounded-lg bg-[#FBF0E1] px-3 py-2 text-sm font-semibold text-[#92400E]">
                {PRAVNE.upozornenieVzor}
              </p>
              <h3 className="mb-3 text-center font-display text-lg font-extrabold">
                Zmluva o nájme bytu
              </h3>
              <TextClankov clanky={textZmluvy(db, zmluva)} />
            </div>
          )}
        </Karta>

        <div className="sticky bottom-[calc(72px+env(safe-area-inset-bottom))] mt-4 flex gap-2 bg-bg/95 py-2 lg:bottom-0">
          {krok > 0 && (
            <Tlacidlo
              varianta="secondary"
              className="flex-1 sm:flex-none"
              onClick={() => {
                setChyby({})
                setKrok((k) => k - 1)
              }}
            >
              Späť
            </Tlacidlo>
          )}
          <Tlacidlo type="submit" className="flex-1 sm:ml-auto sm:flex-none">
            {krok < KROKY.length - 1 ? 'Ďalej' : 'Uložiť návrh zmluvy'}
          </Tlacidlo>
        </div>
      </form>
    </div>
  )
}
