export type UrovenPomeru = 'zelena' | 'jantarova' | 'cervena'

/** Pomer mesačných nákladov na bývanie k čistému príjmu domácnosti. */
export function pomerNajmuKPrijmu(mesacneNaklady: number, cistyPrijem: number) {
  if (cistyPrijem <= 0) return { pomer: Infinity, uroven: 'cervena' as UrovenPomeru }
  const pomer = mesacneNaklady / cistyPrijem
  const uroven: UrovenPomeru = pomer <= 0.33 ? 'zelena' : pomer <= 0.45 ? 'jantarova' : 'cervena'
  return { pomer, uroven }
}
