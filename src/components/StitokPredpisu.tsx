import type { StavPredpisu } from '../domain/vypocty/predpis'
import { dni, eur } from '../domain/format'
import { Stitok } from './ui/Stitok'

export function StitokPredpisu({ stav, oznamene }: { stav: StavPredpisu; oznamene?: string }) {
  if (oznamene && stav.typ !== 'zaplatene') return <Stitok ton="accent">Oznámené, čaká na potvrdenie</Stitok>
  switch (stav.typ) {
    case 'zaplatene':
      return <Stitok ton="ok">Zaplatené</Stitok>
    case 'ciastocne':
      return <Stitok ton="warn">Čiastočne, chýba {eur(stav.chyba)}{stav.meskaDni > 0 ? `, mešká ${dni(stav.meskaDni)}` : ''}</Stitok>
    case 'meska':
      return <Stitok ton="err">Mešká {dni(stav.meskaDni)}</Stitok>
    default:
      return <Stitok>Čaká{stav.dniDoSplatnosti === 0 ? ', splatné dnes' : `, splatné o ${dni(stav.dniDoSplatnosti)}`}</Stitok>
  }
}
