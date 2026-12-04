import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FileText, ChevronRight, Upload, MessageSquare, CircleCheck, Receipt } from 'lucide-react'
import { useNajomnik } from './useNajomnik'
import { useDb } from '../../store/databaza'
import { predpisySoStavom, zalohySpolu } from '../../data/selektory'
import { dnes, teraz } from '../../domain/datumy'
import { datum, eur, ibanFormat, mesiac, sklonuj } from '../../domain/format'
import { noveId } from '../../domain/id'
import { datumPodpisu } from '../../sablony/dokumenty'
import type { Predpis } from '../../domain/typy'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { Tlacidlo, TlacidloOdkaz } from '../../components/ui/Button'
import { Stitok } from '../../components/ui/Stitok'
import { Prazdne } from '../../components/ui/Stavy'
import { Dialog } from '../../components/ui/Dialog'
import { TlacidloKopirovat } from '../../components/ui/Kopirovat'
import { Vysvetlivka } from '../../components/ui/Vysvetlivka'
import { TlacovyDokument } from '../../components/Tlac'

const MAX_VELKOST = 2 * 1024 * 1024

function Riadok({ k, children }: { k: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line py-2.5 last:border-0 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-muted">{k}</dt>
      <dd className="font-medium sm:text-right">{children}</dd>
    </div>
  )
}

export default function NDokumenty() {
  const { db, zmluva, najomnik, byt } = useNajomnik()
  const zmen = useDb((s) => s.zmen)
  const navigate = useNavigate()
  const den = useMemo(() => dnes(), [])
  const [potvrdenie, setPotvrdenie] = useState<Predpis | null>(null)
  const [chyba, setChyba] = useState('')

  const zaplatene = useMemo(
    () =>
      najomnik
        ? predpisySoStavom(db, den, (p) => p.najomnikId === najomnik.id)
            .filter((x) => x.stav.typ === 'zaplatene')
            .sort((a, b) => b.predpis.mesiac.localeCompare(a.predpis.mesiac))
            .slice(0, 6)
        : [],
    [db, den, najomnik],
  )
  if (!zmluva || !najomnik) return <Prazdne nadpis="Nemáte aktívnu zmluvu" />

  const podpisane = datumPodpisu(zmluva)
  const oboma =
    zmluva.podpisy.some((p) => p.kto === 'prenajimatel') &&
    zmluva.podpisy.some((p) => p.kto === 'najomnik')
  const dokZmluvy = db.dokumenty.find((d) => d.zmluvaId === zmluva.id && d.typ === 'zmluva')
  const dodatky = db.dokumenty.filter((d) => d.zmluvaId === zmluva.id && d.typ === 'dodatok')
  const PORADIE = [
    'protokol',
    'gdpr-info',
    'vyuctovanie',
    'domovy-poriadok',
    'vypoved',
    'vratenie-zabezpeky',
    'nahrany',
  ]
  const ostatne = db.dokumenty
    .filter((d) => d.zmluvaId === zmluva.id && PORADIE.includes(d.typ))
    .sort(
      (a, b) =>
        PORADIE.indexOf(a.typ) - PORADIE.indexOf(b.typ) || b.vytvorene.localeCompare(a.vytvorene),
    )
  const p = db.prenajimatel
  const lehota = zmluva.vypovednaLehota ?? 3
  const vsTeraz = db.predpisy
    .filter((x) => x.zmluvaId === zmluva.id)
    .sort((a, b) => b.mesiac.localeCompare(a.mesiac))[0]?.vs

  const nahraj = async (f: File) => {
    setChyba('')
    if (f.size > MAX_VELKOST)
      return setChyba(
        'Súbor je väčší ako 2 MB. V deme sa ukladá do prehliadača, preto vyberte menší.',
      )
    if (!/^image\/|^application\/pdf$/.test(f.type))
      return setChyba('Nahrať môžete obrázok alebo PDF.')
    const data = await new Promise<string>((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.onerror = () => rej(new Error('Súbor sa nepodarilo načítať.'))
      r.readAsDataURL(f)
    })
    zmen(
      (d) => {
        d.dokumenty.push({
          id: noveId('d-'),
          typ: 'nahrany',
          nazov: f.name,
          bytId: zmluva.bytId,
          zmluvaId: zmluva.id,
          vytvorene: teraz(),
          data: { subor: data, mime: f.type },
          podpisy: [],
          nahral: 'najomnik',
        })
      },
      {
        aktivita: `Nahral dokument „${f.name}“`,
        kto: `${najomnik.meno} (nájomník)`,
        toast: 'Dokument je nahraný. Vidí ho aj prenajímateľ.',
        vratitelne: false,
      },
    )
  }

  return (
    <div className="space-y-8">
      <Hlavicka nadpis="Zmluva a dokumenty" popis="Všetko k vášmu nájmu na jednom mieste." />

      <Sekcia nadpis="Vaša zmluva v skratke">
        <Karta className="px-4 py-1">
          <dl className="text-base">
            <Riadok
              k={
                <>
                  Mesačne spolu
                  <Vysvetlivka pojem="zalohy" />
                </>
              }
            >
              <span className="num">{eur(zmluva.najom + zalohySpolu(zmluva.zalohy))}</span>
              <span className="block text-sm font-normal text-muted">
                nájom {eur(zmluva.najom)} + zálohy {eur(zalohySpolu(zmluva.zalohy))}
              </span>
            </Riadok>
            <Riadok k="Kam platiť">
              <span className="num break-all">{ibanFormat(p.iban)}</span>
              {p.ibanUkazkovy && (
                <span className="block text-sm font-normal text-warn-ink">
                  ukážkový IBAN – neplaťte naň
                </span>
              )}
            </Riadok>
            <Riadok
              k={
                <>
                  Variabilný symbol
                  <Vysvetlivka pojem="vs" />
                </>
              }
            >
              každý mesiac iný, teraz <span className="num">{vsTeraz ?? '—'}</span>
            </Riadok>
            <Riadok k="Splatnosť">do {zmluva.splatnostDen}. dňa v mesiaci</Riadok>
            <Riadok k="Nájom">
              {datum(zmluva.od)} – {zmluva.do ? datum(zmluva.do) : 'na dobu neurčitú'}
            </Riadok>
            <Riadok k="Výpovedná lehota">{sklonuj(lehota, 'mesiac', 'mesiace', 'mesiacov')}</Riadok>
            <Riadok k="Drobné opravy">
              do {eur(zmluva.drobneOpravyDo ?? 50, 0)} platíte vy, väčšie prenajímateľ
            </Riadok>
            <Riadok k="Prenajímateľ">
              {p.meno}
              <span className="block">
                <a
                  className="inline-flex min-h-11 items-center text-accent-ink underline"
                  href={`tel:${p.telefon.replace(/\s/g, '')}`}
                >
                  {p.telefon}
                </a>
              </span>
            </Riadok>
          </dl>
          <div className="py-3">
            <TlacidloKopirovat text={p.iban} plnaSirka>
              Skopírovať IBAN
            </TlacidloKopirovat>
          </div>
        </Karta>
      </Sekcia>

      <Sekcia nadpis="Zábezpeka">
        <Karta className="space-y-1 p-4 text-base">
          <p className="flex flex-wrap items-center gap-2">
            <span className="num text-2xl font-extrabold">{eur(zmluva.zabezpeka)}</span>
            <Vysvetlivka pojem="zabezpeka" />
            <Stitok ton="ok">Zložená {datum(zmluva.zabezpekaZlozena ?? zmluva.od)}</Stitok>
          </p>
          <p>
            Vráti sa vám do 30 dní po skončení nájmu a odovzdaní bytu, spolu s vyúčtovaním.
            Odpočítať sa z nej môžu len nezaplatené platby a škody nad bežné opotrebenie.
          </p>
        </Karta>
      </Sekcia>

      <Sekcia nadpis="Nájomná zmluva">
        <Karta className="space-y-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-lg font-bold">Zmluva o nájme bytu zo dňa {datum(podpisane)}</p>
              <p className="text-base text-muted">
                {byt?.adresa}, {byt?.mesto}
              </p>
            </div>
            {oboma ? (
              <Stitok ton="ok">
                <CircleCheck size={14} aria-hidden /> Podpísané oboma stranami, {datum(podpisane)}
              </Stitok>
            ) : (
              <Stitok ton="warn">Čaká na podpis</Stitok>
            )}
          </div>
          {dodatky.length > 0 && (
            <ul className="space-y-1 border-t border-line pt-2">
              {dodatky.map((d) => (
                <li key={d.id}>
                  <Link
                    to={`/najomnik/dokumenty/${d.id}`}
                    className="flex min-h-11 items-center justify-between gap-2 text-base"
                  >
                    <span>{d.nazov}</span>
                    <Stitok ton={d.podpisy.length === 2 ? 'ok' : 'warn'}>
                      {d.podpisy.length === 2 ? 'podpísaný' : 'na podpis'}
                    </Stitok>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            {dokZmluvy && (
              <TlacidloOdkaz
                to={`/najomnik/dokumenty/${dokZmluvy.id}`}
                ikona={<FileText size={18} />}
              >
                Otvoriť zmluvu (PDF)
              </TlacidloOdkaz>
            )}
            <Tlacidlo
              varianta="secondary"
              ikona={<MessageSquare size={18} />}
              onClick={() => navigate('/najomnik/spravy?predmet=zmluva')}
            >
              Opýtať sa na zmluvu
            </Tlacidlo>
          </div>
        </Karta>
      </Sekcia>

      <Sekcia
        nadpis="Ďalšie dokumenty"
        akcia={
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[12px] border border-line-strong bg-surface px-3 text-base font-semibold hover:bg-surface-2">
            <Upload size={18} aria-hidden /> Nahrať dokument
            <input
              type="file"
              accept="image/*,application/pdf"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void nahraj(f)
                e.target.value = ''
              }}
            />
          </label>
        }
      >
        {chyba && (
          <p role="alert" className="text-base text-err-ink">
            {chyba}
          </p>
        )}
        <Karta>
          <ul className="divide-y divide-line">
            {ostatne.map((d) => (
              <li key={d.id}>
                <Link
                  to={`/najomnik/dokumenty/${d.id}`}
                  className="flex min-h-16 items-center gap-3 px-4 py-2 hover:bg-surface-2"
                >
                  <FileText size={22} aria-hidden className="shrink-0 text-accent-ink" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium break-words">{d.nazov}</span>
                    <span className="text-sm text-muted">
                      {datum(d.vytvorene)}
                      {d.nahral === 'najomnik' ? ' · nahrali ste vy' : ''}
                    </span>
                  </span>
                  <ChevronRight size={18} aria-hidden className="text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </Karta>
        <p className="text-sm text-muted">
          Napríklad poistenie domácnosti. V deme sa súbor uloží len vo vašom prehliadači (najviac 2
          MB).
        </p>
      </Sekcia>

      <Sekcia nadpis="Potvrdenia o platbách">
        {zaplatene.length === 0 ? (
          <p className="text-muted">Zatiaľ žiadna potvrdená platba.</p>
        ) : (
          <Karta>
            <ul className="divide-y divide-line">
              {zaplatene.map((x) => (
                <li key={x.predpis.id}>
                  <button
                    type="button"
                    onClick={() => setPotvrdenie(x.predpis)}
                    className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-2"
                  >
                    <Receipt size={20} aria-hidden className="shrink-0 text-ok-ink" />
                    <span className="flex-1 font-medium capitalize">
                      {mesiac(x.predpis.mesiac)}
                    </span>
                    <span className="num">{eur(x.predpis.suma)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Karta>
        )}
      </Sekcia>

      {potvrdenie && (
        <Dialog otvoreny zatvor={() => setPotvrdenie(null)} nadpis="Potvrdenie o platbe" siroky>
          <TlacovyDokument
            nadpis="Potvrdenie o prijatí platby"
            vzor={false}
            subor={`potvrdenie-${potvrdenie.mesiac}`}
          >
            <p>
              Potvrdzujem, že som od nájomcu <strong>{najomnik.meno}</strong> prijal nájomné a
              zálohy za <strong>{mesiac(potvrdenie.mesiac)}</strong> k bytu {byt?.adresa},{' '}
              {byt?.mesto}.
            </p>
            <table className="my-4 w-full">
              <tbody>
                {db.platby
                  .filter((x) => x.predpisId === potvrdenie.id)
                  .map((x) => (
                    <tr key={x.id} className="border-b border-[#ddd]">
                      <td className="py-1">{datum(x.datum)}</td>
                      <td className="py-1">VS {x.vs}</td>
                      <td className="num py-1 text-right font-semibold">{eur(x.suma)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <p className="mt-10 border-t border-[#999] pt-1 text-sm sm:w-64">
              {p.meno}, prenajímateľ
            </p>
          </TlacovyDokument>
        </Dialog>
      )}
    </div>
  )
}
