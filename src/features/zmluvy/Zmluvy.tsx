import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FileText, Plus, ClipboardList, FilePen, FileX, HandCoins, ChevronRight } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { datum } from '../../domain/format'
import { Hlavicka, Karta, Sekcia } from '../../components/ui/Karta'
import { TlacidloOdkaz } from '../../components/ui/Button'
import { Stitok } from '../../components/ui/Stitok'
import { Prazdne, Upozornenie } from '../../components/ui/Stavy'
import { PRAVNE } from '../../config/pravne'
import { NovyDokument, type TypSablony } from './NovyDokument'

const SABLONY: { typ: TypSablony; nazov: string; popis: string; ikona: typeof FileText }[] = [
  { typ: 'protokol', nazov: 'Preberací protokol', popis: 'Stav bytu, inventár, merače, kľúče', ikona: ClipboardList },
  { typ: 'dodatok', nazov: 'Dodatok o zmene nájmu', popis: 'Nová výška nájomného', ikona: FilePen },
  { typ: 'vypoved', nazov: 'Výpoveď', popis: 'Výpoveď z nájmu prenajímateľom', ikona: FileX },
  { typ: 'vratenie-zabezpeky', nazov: 'Vrátenie zábezpeky', popis: 'Potvrdenie o vrátení', ikona: HandCoins },
]

export default function Zmluvy() {
  const db = useDb((s) => s.db)
  const navigate = useNavigate()
  const [sablona, setSablona] = useState<TypSablony | null>(null)
  const zmluvy = [...db.zmluvy].sort((a, b) => b.vytvorene.localeCompare(a.vytvorene))
  const dokumenty = db.dokumenty.filter((d) => d.typ !== 'zmluva').sort((a, b) => b.vytvorene.localeCompare(a.vytvorene))

  return (
    <div className="space-y-8">
      <Hlavicka nadpis="Zmluvy a dokumenty" popis="Nájomné zmluvy, protokoly a ďalšie dokumenty na podpis." akcie={<TlacidloOdkaz to="/app/zmluvy/nova" ikona={<Plus size={18} />}>Nová zmluva</TlacidloOdkaz>} />
      <Upozornenie>{PRAVNE.upozornenieVzor}</Upozornenie>

      <Sekcia nadpis="Nájomné zmluvy">
        {zmluvy.length === 0 ? (
          <Prazdne nadpis="Zatiaľ žiadna zmluva" text="Sprievodca vás prevedie krok za krokom." akcia={<TlacidloOdkaz to="/app/zmluvy/nova">Vytvoriť zmluvu</TlacidloOdkaz>} />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {zmluvy.map((z) => {
              const byt = db.byty.find((b) => b.id === z.bytId)
              return (
                <li key={z.id}>
                  <Link to={`/app/zmluvy/${z.id}`} className="block">
                    <Karta className="p-4 hover:border-line-strong hover:bg-surface-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0"><p className="font-bold">{z.najomnikMeno}</p><p className="text-sm text-muted">{byt?.nazov}</p></div>
                        <Stitok ton={z.stav === 'podpisana' ? 'ok' : z.stav === 'navrh' ? 'accent' : 'neutral'}>{z.stav === 'podpisana' ? 'Platná' : z.stav === 'navrh' ? 'Návrh – čaká na podpis' : 'Ukončená'}</Stitok>
                      </div>
                      <p className="num mt-2 text-sm text-muted">{datum(z.od)} – {z.do ? datum(z.do) : 'neurčito'}</p>
                    </Karta>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </Sekcia>

      <Sekcia nadpis="Vytvoriť dokument">
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SABLONY.map((s) => (
            <li key={s.typ}>
              <button type="button" onClick={() => setSablona(s.typ)} className="flex h-full w-full items-start gap-3 rounded-card border border-line bg-surface p-4 text-left hover:border-line-strong hover:bg-surface-2">
                <s.ikona size={22} className="mt-0.5 shrink-0 text-accent-ink" aria-hidden />
                <span><span className="block font-semibold">{s.nazov}</span><span className="block text-sm text-muted">{s.popis}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </Sekcia>

      <Sekcia nadpis="Dokumenty">
        {dokumenty.length === 0 ? (
          <Prazdne nadpis="Žiadne dokumenty" />
        ) : (
          <Karta><ul className="divide-y divide-line">
            {dokumenty.map((d) => (
              <li key={d.id}>
                <Link to={`/app/dokumenty/${d.id}`} className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-surface-2">
                  <FileText size={20} aria-hidden className="shrink-0 text-muted" />
                  <span className="min-w-0 flex-1"><span className="block font-medium">{d.nazov}</span><span className="text-sm text-muted">{datum(d.vytvorene)}{d.podpisy.length === 2 ? ' · podpísané' : ''}</span></span>
                  <ChevronRight size={18} aria-hidden className="text-muted" />
                </Link>
              </li>
            ))}
          </ul></Karta>
        )}
      </Sekcia>

      {sablona && <NovyDokument typ={sablona} zavri={() => setSablona(null)} vytvorene={(id) => navigate(`/app/dokumenty/${id}`)} />}
    </div>
  )
}
