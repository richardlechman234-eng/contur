import { Building2, ChartColumn, ClipboardCheck, FileText, Gauge, House, Megaphone, MessageSquare, Settings, Users, Wallet, Wrench, MessageSquareHeart, Ellipsis, Hammer } from 'lucide-react'
import type { NavPolozka, NavSkupina } from './AppRozlozenie'

const P = {
  domov: { to: '/app', nazov: 'Domov', ikona: House, koniec: true, tour: 'domov' },
  byty: { to: '/app/byty', nazov: 'Byty', ikona: Building2, tour: 'byty' },
  inzerat: { to: '/app/inzerat', nazov: 'Inzerát', ikona: Megaphone, popis: 'Text inzerátu pre portály' },
  zaujemcovia: { to: '/app/zaujemcovia', nazov: 'Záujemcovia', ikona: Users, popis: 'Obhliadky a stav záujemcov' },
  prihlasky: { to: '/app/prihlasky', nazov: 'Prihlášky', ikona: ClipboardCheck, popis: 'Porovnanie a preverenie' },
  udrzba: { to: '/app/udrzba', nazov: 'Údržba', ikona: Wrench, popis: 'Poruchy od nájomníkov' },
  spravy: { to: '/app/spravy', nazov: 'Správy', ikona: MessageSquare, popis: 'Komunikácia s nájomníkmi' },
  platby: { to: '/app/platby', nazov: 'Platby', ikona: Wallet, tour: 'platby' },
  vyuctovanie: { to: '/app/vyuctovanie', nazov: 'Vyúčtovanie', ikona: Gauge, popis: 'Ročné vyúčtovanie záloh' },
  naklady: { to: '/app/naklady', nazov: 'Náklady a dane', ikona: ChartColumn, popis: 'Výdavky a daňový prehľad' },
  zmluvy: { to: '/app/zmluvy', nazov: 'Zmluvy a dokumenty', ikona: FileText, popis: 'Zmluvy, protokoly, dodatky' },
  remeselnici: { to: '/app/remeselnici', nazov: 'Remeselníci', ikona: Hammer, popis: 'Váš zoznam kontaktov' },
  nastavenia: { to: '/app/nastavenia', nazov: 'Nastavenia', ikona: Settings, popis: 'Profil, súkromie, tím' },
  spatna: { to: '/app/spatna-vazba', nazov: 'Spätná väzba', ikona: MessageSquareHeart, popis: 'Čo vám chýba alebo nefunguje' },
} satisfies Record<string, NavPolozka>

export const SKUPINY_PRENAJIMATEL: NavSkupina[] = [
  { nazov: 'Prehľad', polozky: [P.domov] },
  { nazov: 'Nájomníci', polozky: [P.byty, P.inzerat, P.zaujemcovia, P.prihlasky, P.udrzba, P.spravy] },
  { nazov: 'Peniaze', polozky: [P.platby, P.vyuctovanie, P.naklady] },
  { nazov: 'Dokumenty a ostatné', polozky: [P.zmluvy, P.remeselnici, P.nastavenia, P.spatna] },
]

export const SPODNA_PRENAJIMATEL: NavPolozka[] = [P.domov, P.byty, P.platby, { ...P.udrzba, popis: undefined }, { to: '/app/viac', nazov: 'Viac', ikona: Ellipsis }]
