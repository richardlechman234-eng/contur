import { useParams } from 'react-router-dom'
import { VerejneRozlozenie } from '../../components/layout/VerejneRozlozenie'
import { PRAVNE_TEXTY } from '../../config/texty-pravne'
import { Prazdne } from '../../components/ui/Stavy'

export default function PravnyText() {
  const { typ } = useParams()
  const t = PRAVNE_TEXTY[typ as keyof typeof PRAVNE_TEXTY]
  return (
    <VerejneRozlozenie>
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        {!t ? <Prazdne nadpis="Stránka sa nenašla" /> : (
          <article>
            <p className="mb-3 inline-block rounded-lg bg-warn-soft px-3 py-1 text-sm font-bold text-warn-ink">NÁVRH, nutná právna kontrola</p>
            <h1 className="text-3xl font-extrabold">{t.nadpis}</h1>
            <div className="mt-6 space-y-5 text-[17px] leading-relaxed">
              {t.odseky.map((o, i) => (
                <section key={i}>
                  {o.nadpis && <h2 className="mb-1 text-lg font-bold">{o.nadpis}</h2>}
                  <p>{o.text}</p>
                </section>
              ))}
            </div>
          </article>
        )}
      </div>
    </VerejneRozlozenie>
  )
}
