import { CurrencyCode, PaymentOptions, encode } from 'bysquare/pay'

export interface UdajePlatby {
  iban: string
  suma: number
  vs: string
  sprava: string
  prijemca: string
  splatnost?: string // RRRR-MM-DD
}

/**
 * Vytvorí reťazec PAY by square (verzia 1.2.0) na vloženie do QR kódu.
 * Diakritika sa odstráni, lebo ju niektoré bankové aplikácie nepodporujú.
 */
export function payBySquare(u: UdajePlatby): string {
  return encode({
    payments: [
      {
        type: PaymentOptions.PaymentOrder,
        amount: Math.round(u.suma * 100) / 100,
        currencyCode: CurrencyCode.EUR,
        variableSymbol: u.vs,
        paymentNote: u.sprava.slice(0, 140),
        paymentDueDate: u.splatnost ? u.splatnost.replace(/-/g, '') : undefined,
        beneficiary: { name: u.prijemca.slice(0, 70) },
        bankAccounts: [{ iban: u.iban.replace(/\s+/g, '').toUpperCase() }],
      },
    ],
  })
}
