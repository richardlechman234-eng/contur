import { Building2, ChartColumn, ClipboardCheck, FileText, Gauge, House, Megaphone, MessageSquare, Settings, Users, Wallet, Wrench, MessageSquareHeart, Ellipsis, Hammer } from 'lucide-react'

export const HLAVNE = [
  { to: '/app', nazov: 'Domov', ikona: House, koniec: true },
  { to: '/app/byty', nazov: 'Byty', ikona: Building2 },
  { to: '/app/platby', nazov: 'Platby', ikona: Wallet },
  { to: '/app/udrzba', nazov: 'Údržba', ikona: Wrench },
]

export const DALSIE = [
  { to: '/app/inzerat', nazov: 'Inzerát', ikona: Megaphone, popis: 'Text inzerátu pre portály' },
  { to: '/app/zaujemcovia', nazov: 'Záujemcovia', ikona: Users, popis: 'Obhliadky a stav záujemcov' },
  { to: '/app/prihlasky', nazov: 'Prihlášky', ikona: ClipboardCheck, popis: 'Porovnanie a preverenie' },
  { to: '/app/zmluvy', nazov: 'Zmluvy a dokumenty', ikona: FileText, popis: 'Zmluvy, protokoly, dodatky' },
  { to: '/app/vyuctovanie', nazov: 'Vyúčtovanie', ikona: Gauge, popis: 'Ročné vyúčtovanie záloh' },
  { to: '/app/naklady', nazov: 'Náklady a dane', ikona: ChartColumn, popis: 'Výdavky a daňový prehľad' },
  { to: '/app/remeselnici', nazov: 'Remeselníci', ikona: Hammer, popis: 'Váš zoznam kontaktov' },
  { to: '/app/spravy', nazov: 'Správy', ikona: MessageSquare, popis: 'Komunikácia s nájomníkmi' },
  { to: '/app/nastavenia', nazov: 'Nastavenia', ikona: Settings, popis: 'Profil, súkromie, tím' },
  { to: '/app/spatna-vazba', nazov: 'Poslať spätnú väzbu', ikona: MessageSquareHeart, popis: 'Čo vám chýba alebo nefunguje' },
]

export const VIAC = { to: '/app/viac', nazov: 'Viac', ikona: Ellipsis }
