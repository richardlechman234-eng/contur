import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ClipboardList } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { podpisZmluvu } from '../../data/akcie'
import { dnes } from '../../domain/datumy'
import { textZmluvy } from '../../sablony/dokumenty'
import { Stitok } from '../../components/ui/Stitok'
import { Tlacidlo, TlacidloOdkaz } from '../../components/ui/Button'
import { Prazdne, Upozornenie } from '../../components/ui/Stavy'
import { TlacovyDokument } from '../../components/Tlac'
import { Podpisy, TextClankov } from '../../components/Dokument'
import { NovyDokument } from './NovyDokument'

export default function ZmluvaDetail() {
  const { id } = useParams()
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const navigate = useNavigate()
  const den = useMemo(() => dnes(), [])
  const [protokol, setProtokol] = useState(false)
  const z = db.zmluvy.find((x) => x.id === id)
  if (!z) return <Prazdne nadpis="Zmluva sa nenašla" akcia={<TlacidloOdkaz to="/app/zmluvy">Späť na zmluvy</TlacidloOdkaz>} />
  const maProtokol = db.dokumenty.some((d) => d.zmluvaId === z.id && d.typ === 'protokol')

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/app/zmluvy" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold text-muted hover:text-ink"><ArrowLeft size={18} aria-hidden /> Zmluvy</Link>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-extrabold">Zmluva – {z.najomnikMeno}</h1>
        <Stitok ton={z.stav === 'podpisana' ? 'ok' : z.stav === 'navrh' ? 'accent' : 'neutral'}>{z.stav === 'podpisana' ? 'Platná' : z.stav === 'navrh' ? 'Čaká na podpis' : 'Ukončená'}</Stitok>
      </div>
      {z.stav === 'navrh' && <Upozornenie ton="info">Podpíšte zmluvu za obe strany (v deme simulácia). Po podpise vznikne nájomník a prvý predpis platby s QR kódom.</Upozornenie>}
      {z.stav === 'podpisana' && (
        <Upozornenie ton="ok" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>{maProtokol ? 'Zmluva platí, preberací protokol je hotový.' : 'Zmluva platí. Ďalší krok: preberací protokol pri odovzdaní bytu.'}</span>
          <span className="flex flex-wrap gap-2">
            {!maProtokol && <Tlacidlo ikona={<ClipboardList size={18} />} onClick={() => setProtokol(true)}>Preberací protokol</Tlacidlo>}
            <TlacidloOdkaz varianta="secondary" to={`/app/platby?m=${z.od.slice(0, 7)}`}>Predpis platieb</TlacidloOdkaz>
          </span>
        </Upozornenie>
      )}
      <TlacovyDokument nadpis="Zmluva o nájme bytu">
        <TextClankov clanky={textZmluvy(db, z)} />
        <Podpisy
          podpisy={z.podpisy}
          mena={{ prenajimatel: db.prenajimatel.meno, najomnik: z.najomnikMeno }}
          podpis={z.stav === 'navrh' ? (p) => zmen((d) => { podpisZmluvu(d, z.id, p, den) }, { aktivita: `Podpísal zmluvu (${p.kto === 'prenajimatel' ? 'prenajímateľ' : 'nájomca'}: ${p.meno})`, toast: 'Podpis je uložený.', kto: p.meno }) : undefined}
        />
      </TlacovyDokument>
      {protokol && <NovyDokument typ="protokol" zmluvaId={z.id} zavri={() => setProtokol(false)} vytvorene={(i) => navigate(`/app/dokumenty/${i}`)} />}
    </div>
  )
}
