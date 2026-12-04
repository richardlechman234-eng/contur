import { Link } from 'react-router-dom'
import { FileText, ChevronRight } from 'lucide-react'
import { useNajomnik } from './useNajomnik'
import { datum, eur } from '../../domain/format'
import { zalohySpolu } from '../../data/selektory'
import { Hlavicka, Karta, Udaj } from '../../components/ui/Karta'
import { Prazdne } from '../../components/ui/Stavy'

export default function NDokumenty() {
  const { db, zmluva } = useNajomnik()
  const dokumenty = db.dokumenty.filter((d) => zmluva && d.zmluvaId === zmluva.id).sort((a, b) => b.vytvorene.localeCompare(a.vytvorene))
  return (
    <div className="space-y-6">
      <Hlavicka nadpis="Zmluva a dokumenty" />
      {zmluva && (
        <Karta className="p-4">
          <dl className="grid grid-cols-2 gap-4">
            <Udaj nazov="Nájom od" hodnota={datum(zmluva.od)} />
            <Udaj nazov="Nájom do" hodnota={zmluva.do ? datum(zmluva.do) : 'neurčito'} />
            <Udaj nazov="Mesačne spolu" hodnota={<span className="num">{eur(zmluva.najom + zalohySpolu(zmluva.zalohy))}</span>} />
            <Udaj nazov="Splatnosť" hodnota={`do ${zmluva.splatnostDen}. dňa v mesiaci`} />
            <Udaj nazov="Zábezpeka" hodnota={<span className="num">{eur(zmluva.zabezpeka)}</span>} />
          </dl>
        </Karta>
      )}
      {dokumenty.length === 0 ? <Prazdne nadpis="Žiadne dokumenty" /> : (
        <Karta><ul className="divide-y divide-line">
          {dokumenty.map((d) => (
            <li key={d.id}>
              <Link to={`/najomnik/dokumenty/${d.id}`} className="flex min-h-16 items-center gap-3 px-4 py-2 hover:bg-surface-2">
                <FileText size={22} aria-hidden className="shrink-0 text-accent-ink" />
                <span className="min-w-0 flex-1"><span className="block font-medium">{d.nazov}</span><span className="text-sm text-muted">{datum(d.vytvorene)} · PDF na stiahnutie</span></span>
                <ChevronRight size={18} aria-hidden className="text-muted" />
              </Link>
            </li>
          ))}
        </ul></Karta>
      )}
    </div>
  )
}
