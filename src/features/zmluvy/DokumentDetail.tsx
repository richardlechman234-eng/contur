import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useDb } from '../../store/databaza'
import { NAZVY_DOKUMENTOV, textDokumentu, textZmluvy } from '../../sablony/dokumenty'
import { Prazdne } from '../../components/ui/Stavy'
import { TlacidloOdkaz, triedyTlacidla } from '../../components/ui/Button'
import { datum } from '../../domain/format'
import { TlacovyDokument } from '../../components/Tlac'
import { Podpisy, TextClankov } from '../../components/Dokument'
import { VyuctovanieText } from '../vyuctovanie/VyuctovanieText'
import type { Podpis } from '../../domain/typy'

export default function DokumentDetail() {
  const { id } = useParams()
  const { pathname } = useLocation()
  const najomnik = pathname.startsWith('/najomnik')
  const spat = najomnik ? '/najomnik/dokumenty' : '/app/zmluvy'
  const db = useDb((s) => s.db)
  const zmen = useDb((s) => s.zmen)
  const d = db.dokumenty.find((x) => x.id === id)
  if (!d)
    return (
      <Prazdne
        nadpis="Dokument sa nenašiel"
        akcia={<TlacidloOdkaz to={spat}>Späť</TlacidloOdkaz>}
      />
    )
  const z = db.zmluvy.find((x) => x.id === d.zmluvaId)
  const byt = db.byty.find((b) => b.id === d.bytId)
  const vyuct =
    d.typ === 'vyuctovanie' ? db.vyuctovania.find((v) => v.id === d.data.vyuctovanieId) : undefined
  const podpisovatelny = ['protokol', 'dodatok', 'vypoved', 'vratenie-zabezpeky'].includes(d.typ)
  const podpis = (p: Podpis) => {
    if (najomnik && p.kto !== 'najomnik') return
    zmen(
      (x) => {
        const dok = x.dokumenty.find((y) => y.id === d.id)!
        dok.podpisy = dok.podpisy.filter((y) => y.kto !== p.kto).concat(p)
        // dodatok o zmene nájmu po podpise oboma stranami zmení zmluvu a budúce predpisy
        if (dok.typ === 'dodatok' && dok.data.zmena === 'najom' && dok.podpisy.length === 2) {
          const zz = x.zmluvy.find((y) => y.id === dok.zmluvaId)
          if (zz) zz.najom = Number(dok.data.novyNajom)
        }
      },
      {
        aktivita: `Podpísal dokument „${d.nazov}“ (${p.meno})`,
        kto: p.meno,
        toast: 'Podpis je uložený.',
      },
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link
        to={spat}
        className="inline-flex min-h-11 items-center gap-1 text-base font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft size={18} aria-hidden /> Späť
      </Link>
      <h1 className="text-2xl font-extrabold">{d.nazov}</h1>
      {d.typ === 'nahrany' ? (
        <div className="space-y-3 rounded-card border border-line bg-surface p-4">
          <p className="text-base text-muted">
            Nahral {d.nahral === 'najomnik' ? 'nájomník' : 'prenajímateľ'} {datum(d.vytvorene)}.
          </p>
          {String(d.data.mime).startsWith('image/') ? (
            <img
              src={String(d.data.subor)}
              alt={d.nazov}
              className="max-h-[70vh] w-auto rounded-lg"
            />
          ) : (
            <a
              href={String(d.data.subor)}
              download={d.nazov}
              className={triedyTlacidla('primary', 'md')}
            >
              Stiahnuť súbor
            </a>
          )}
        </div>
      ) : (
        <TlacovyDokument
          nadpis={NAZVY_DOKUMENTOV[d.typ]}
          vzor={d.typ !== 'vyuctovanie'}
          subor={d.nazov}
        >
          {d.typ === 'zmluva' && z ? (
            <>
              <TextClankov clanky={textZmluvy(db, z)} />
              <Podpisy
                podpisy={z.podpisy}
                mena={{ prenajimatel: db.prenajimatel.meno, najomnik: z.najomnikMeno }}
              />
            </>
          ) : d.typ === 'vyuctovanie' && vyuct ? (
            <VyuctovanieText vyuctovanie={vyuct} />
          ) : (
            <>
              <TextClankov clanky={textDokumentu(db, d, z, byt)} cislovat={false} />
              {Array.isArray(d.data.fotky) && d.data.fotky.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {d.data.fotky.map((f, i) => (
                    <img
                      key={i}
                      src={f}
                      alt={`Fotka ${i + 1} k protokolu`}
                      className="aspect-square w-full rounded object-cover"
                    />
                  ))}
                </div>
              )}
              {podpisovatelny && (
                <Podpisy
                  podpisy={d.podpisy}
                  mena={{ prenajimatel: db.prenajimatel.meno, najomnik: z?.najomnikMeno ?? '' }}
                  podpis={d.podpisy.length < 2 ? podpis : undefined}
                />
              )}
            </>
          )}
        </TlacovyDokument>
      )}
    </div>
  )
}
