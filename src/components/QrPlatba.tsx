import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { payBySquare, type UdajePlatby } from '../domain/vypocty/paybysquare'
import { eur, ibanFormat, datum } from '../domain/format'
import { TlacidloKopirovat } from './ui/Kopirovat'
import { Chyba } from './ui/Stavy'
import { Vysvetlivka } from './ui/Vysvetlivka'

/** QR kód PAY by square + údaje na ručnú platbu. */
export function QrPlatba({
  udaje,
  ukazkovy,
  kompaktne,
}: {
  udaje: UdajePlatby
  ukazkovy?: boolean
  kompaktne?: boolean
}) {
  const [svg, setSvg] = useState<string | null>(null)
  const [chybaQr, setChybaQr] = useState<string | null>(null)
  const vysledok = useMemo(() => {
    try {
      return { retazec: payBySquare(udaje), chyba: null }
    } catch (e) {
      return {
        retazec: null,
        chyba: `QR kód sa nedá vytvoriť: ${(e as Error).message}. Skontrolujte IBAN v Nastaveniach.`,
      }
    }
  }, [udaje])

  useEffect(() => {
    if (!vysledok.retazec) return
    let zruseny = false
    QRCode.toString(vysledok.retazec, {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 2,
      color: { dark: '#1B1F22', light: '#FFFFFF' },
    })
      .then((s) => !zruseny && setSvg(s))
      .catch(() => !zruseny && setChybaQr('QR kód sa nepodarilo vytvoriť.'))
    return () => {
      zruseny = true
    }
  }, [vysledok])

  const chyba = vysledok.chyba ?? chybaQr
  if (chyba) return <Chyba text={chyba} />

  return (
    <div className={`grid gap-4 ${kompaktne ? '' : 'sm:grid-cols-[200px_1fr]'} items-start`}>
      <figure className="mx-auto w-full max-w-[220px]">
        {svg ? (
          <div
            className="relative rounded-[12px] border border-line bg-white p-2"
            role="img"
            aria-label={`QR kód PAY by square na platbu ${eur(udaje.suma)}`}
          >
            <div
              dangerouslySetInnerHTML={{ __html: svg }}
              className="[&>svg]:h-auto [&>svg]:w-full"
            />
          </div>
        ) : (
          <div
            className="aspect-square animate-pulse rounded-[12px] bg-line"
            aria-label="Načítavam QR kód"
          />
        )}
        <figcaption className="mt-2 text-center text-sm text-muted">
          Naskenujte v aplikácii banky
        </figcaption>
      </figure>
      <div>
        <dl className="space-y-2 text-base">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Suma</dt>
            <dd className="num text-lg font-bold">{eur(udaje.suma)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Variabilný symbol<Vysvetlivka pojem="vs" /></dt>
            <dd className="num font-semibold">{udaje.vs}</dd>
          </div>
          {udaje.splatnost && (
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Splatnosť</dt>
              <dd className="num">{datum(udaje.splatnost)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Príjemca</dt>
            <dd className="text-right">{udaje.prijemca}</dd>
          </div>
          <div>
            <dt className="text-muted">
              IBAN
              {ukazkovy && (
                <span className="ml-1 font-semibold text-warn-ink">(ukážkový – neplaťte naň)</span>
              )}
            </dt>
            <dd className="num font-semibold break-all">{ibanFormat(udaje.iban)}</dd>
          </div>
          <div>
            <dt className="text-muted">Správa pre príjemcu</dt>
            <dd>{udaje.sprava}</dd>
          </div>
        </dl>
        <div className="pt-3 netlacit">
          <TlacidloKopirovat text={udaje.iban.replace(/\s/g, '')} plnaSirka>
            Skopírovať IBAN
          </TlacidloKopirovat>
        </div>
      </div>
    </div>
  )
}
