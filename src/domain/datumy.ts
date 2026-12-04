/** Práca s dátumami bez časových pásiem (všetko ako lokálny dátum). */
export function iso(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const den = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${den}`
}
export function zIso(s: string): Date {
  const [r, m, d] = s.slice(0, 10).split('-').map(Number)
  return new Date(r, m - 1, d)
}
export function dnes(): string {
  return iso(new Date())
}
export function teraz(): string {
  const d = new Date()
  return `${iso(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
export function pridajDni(s: string, n: number): string {
  const d = zIso(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
export function pridajMesiace(s: string, n: number): string {
  const d = zIso(s)
  const den = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + n)
  const posledny = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(den, posledny))
  return iso(d)
}
/** Počet dní medzi dátumami (b − a). */
export function rozdielDni(a: string, b: string): number {
  return Math.round((zIso(b).getTime() - zIso(a).getTime()) / 86_400_000)
}
export function mesiacZ(s: string): string {
  return s.slice(0, 7)
}
export function posunMesiac(rrrrmm: string, n: number): string {
  return pridajMesiace(`${rrrrmm}-01`, n).slice(0, 7)
}
