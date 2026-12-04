import { useParams } from 'react-router-dom'
import { VerejneRozlozenie } from '../../components/layout/VerejneRozlozenie'
import { PRAVNE_TEXTY } from '../../config/texty-pravne'
import { Prazdne } from '../../components/ui/Stavy'
import { ULOZISKA } from '../../config/ulozisko'
import { NastaveniaSukromia } from '../../components/Sukromie'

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
            <div className="mt-6 space-y-5 text-lg leading-relaxed">
              {t.odseky.map((o, i) => (
                <section key={i}>
                  {o.nadpis && <h2 className="mb-1 text-lg font-bold">{o.nadpis}</h2>}
                  <p>{o.text}</p>
                </section>
              ))}
            </div>
            {typ === 'cookies' && (
              <section className="mt-8">
                <h2 className="mb-3 text-lg font-bold">Čo presne ukladáme vo vašom prehliadači</h2>
                <div className="overflow-x-auto rounded-card border border-line bg-surface" role="region" aria-label="Tabuľka úložísk" tabIndex={0}>
                  <table className="w-full min-w-[560px] text-left text-base">
                    <thead className="bg-surface-2 text-sm text-muted"><tr><th className="px-3 py-2 font-semibold">Názov</th><th className="px-3 py-2 font-semibold">Na čo slúži</th><th className="px-3 py-2 font-semibold">Ako dlho</th><th className="px-3 py-2 font-semibold">Nevyhnutné</th></tr></thead>
                    <tbody>
                      {ULOZISKA.map((u) => (
                        <tr key={u.kluc} className="border-t border-line align-top">
                          <td className="px-3 py-2 font-mono text-sm">{u.kluc}</td>
                          <td className="px-3 py-2">{u.ucel}</td>
                          <td className="px-3 py-2">{u.trvanie}</td>
                          <td className="px-3 py-2">{u.nevyhnutne ? 'Áno' : 'Nie, len pohodlie'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-base text-muted">Ide o úložisko prehliadača (localStorage), nie o cookies. Nič sa neposiela na server.</p>
                <NastaveniaSukromia className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent-ink underline underline-offset-4" />
              </section>
            )}
          </article>
        )}
      </div>
    </VerejneRozlozenie>
  )
}
