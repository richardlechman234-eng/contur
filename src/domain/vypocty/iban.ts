/** Kontrola IBAN podľa ISO 13616 (mod 97). */
export function jePlatnyIban(vstup: string): boolean {
  const iban = vstup.replace(/\s+/g, '').toUpperCase()
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return false
  if (iban.startsWith('SK') && iban.length !== 24) return false
  const presun = iban.slice(4) + iban.slice(0, 4)
  const cisla = presun.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55))
  let zvysok = 0
  for (const ch of cisla) zvysok = (zvysok * 10 + Number(ch)) % 97
  return zvysok === 1
}
