/** Všetky položky localStorage, ktoré Nájomko používa. Zobrazujú sa na stránke Cookies. */
export const ULOZISKA = [
  { kluc: 'najomko-demo-v1', ucel: 'Údaje dema: byty, nájomníci, platby, dokumenty a vaše zmeny.', trvanie: 'Kým ich nevymažete', nevyhnutne: true },
  { kluc: 'najomko-ui', ucel: 'Zobrazenie: svetlý alebo tmavý režim a vybraný nájomník v deme.', trvanie: 'Kým ich nevymažete', nevyhnutne: false },
  { kluc: 'najomko-info-sukromie', ucel: 'Zapamätá si, že ste zavreli informáciu o súkromí.', trvanie: 'Kým ich nevymažete', nevyhnutne: false },
  { kluc: 'najomko-prehliadka', ucel: 'Zapamätá si, že ste videli úvodnú prehliadku.', trvanie: 'Kým ich nevymažete', nevyhnutne: false },
]

export function citaj(kluc: string): string | null {
  try {
    return localStorage.getItem(kluc)
  } catch {
    return null
  }
}
export function zapis(kluc: string, hodnota: string) {
  try {
    localStorage.setItem(kluc, hodnota)
  } catch {
    /* súkromné okno – nevadí */
  }
}
export function vymazVsetkyUdajeDema() {
  for (const u of ULOZISKA) {
    try {
      localStorage.removeItem(u.kluc)
    } catch {
      /* nič */
    }
  }
}
