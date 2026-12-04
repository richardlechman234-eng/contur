import { lazy, Suspense, type ComponentType } from 'react'
import { createHashRouter, Outlet } from 'react-router-dom'
import { Building2, House, Wallet, Wrench, Ellipsis, FileText, Gauge, MessageSquare } from 'lucide-react'
import { AppRozlozenie } from '../components/layout/AppRozlozenie'
import { SKUPINY_PRENAJIMATEL, SPODNA_PRENAJIMATEL } from '../components/layout/navigacia'
import { Nacitavanie } from '../components/ui/Stavy'
import { ChybaStranky } from './ChybaStranky'

function s(nacitaj: () => Promise<{ default: ComponentType }>) {
  const C = lazy(nacitaj)
  return (
    <Suspense fallback={<Nacitavanie />}>
      <C />
    </Suspense>
  )
}

const NAJOMNIK_SPODNA = [
  { to: '/najomnik', nazov: 'Domov', ikona: House, koniec: true },
  { to: '/najomnik/platby', nazov: 'Platby', ikona: Wallet },
  { to: '/najomnik/porucha', nazov: 'Porucha', ikona: Wrench },
  { to: '/najomnik/spravy', nazov: 'Správy', ikona: MessageSquare },
  { to: '/najomnik/viac', nazov: 'Viac', ikona: Ellipsis },
]
const NAJOMNIK_BOCNA = [
  ...NAJOMNIK_SPODNA.slice(0, 4),
  { to: '/najomnik/dokumenty', nazov: 'Zmluva a dokumenty', ikona: FileText },
  { to: '/najomnik/merace', nazov: 'Stav meračov', ikona: Gauge },
  { to: '/najomnik/viac', nazov: 'Kontakty a viac', ikona: Building2 },
]

export const router = createHashRouter([
  {
    path: '/',
    element: <Outlet />,
    errorElement: <ChybaStranky />,
    children: [
      { index: true, element: s(() => import('../features/verejne/Uvod')) },
      { path: 'pravne/:typ', element: s(() => import('../features/verejne/PravnyText')) },
      { path: 'byt/:id', element: s(() => import('../features/verejne/VerejnyByt')) },
      { path: 'prihlaska/:id', element: s(() => import('../features/verejne/PrihlaskaFormular')) },
      {
        path: 'app',
        element: (
          <AppRozlozenie
            spodna={SPODNA_PRENAJIMATEL}
            skupiny={SKUPINY_PRENAJIMATEL}
            rola="Prenajímateľ"
            domov="/app"
            prepnut={{ to: '/najomnik', text: 'Pozrieť ako nájomník' }}
            prehliadka={[
              { ciel: 'domov', text: 'Tu vidíte, čo treba dnes vybaviť.' },
              { ciel: 'byty', text: 'Tu sú vaše byty a nájomníci.' },
              { ciel: 'platby', text: 'Tu sú platby s QR kódom.' },
            ]}
          />
        ),
        errorElement: <ChybaStranky />,
        children: [
          { index: true, element: s(() => import('../features/domov/Domov')) },
          { path: 'byty', element: s(() => import('../features/byty/Byty')) },
          { path: 'byty/:id', element: s(() => import('../features/byty/BytDetail')) },
          { path: 'inzerat', element: s(() => import('../features/inzerat/Inzerat')) },
          { path: 'zaujemcovia', element: s(() => import('../features/zaujemcovia/Zaujemcovia')) },
          { path: 'prihlasky', element: s(() => import('../features/prihlasky/Prihlasky')) },
          { path: 'zmluvy', element: s(() => import('../features/zmluvy/Zmluvy')) },
          { path: 'zmluvy/nova', element: s(() => import('../features/zmluvy/SprievodcaZmluvou')) },
          { path: 'zmluvy/:id', element: s(() => import('../features/zmluvy/ZmluvaDetail')) },
          { path: 'dokumenty/:id', element: s(() => import('../features/zmluvy/DokumentDetail')) },
          { path: 'platby', element: s(() => import('../features/platby/Platby')) },
          { path: 'vyuctovanie', element: s(() => import('../features/vyuctovanie/Vyuctovanie')) },
          { path: 'naklady', element: s(() => import('../features/naklady/Naklady')) },
          { path: 'udrzba', element: s(() => import('../features/udrzba/Udrzba')) },
          { path: 'remeselnici', element: s(() => import('../features/udrzba/Remeselnici')) },
          { path: 'spravy', element: s(() => import('../features/spravy/Spravy')) },
          { path: 'nastavenia', element: s(() => import('../features/nastavenia/Nastavenia')) },
          { path: 'spatna-vazba', element: s(() => import('../features/spatna-vazba/SpatnaVazba')) },
          { path: 'viac', element: s(() => import('../features/domov/Viac')) },
          { path: '*', element: s(() => import('../features/verejne/Nenajdene')) },
        ],
      },
      {
        path: 'najomnik',
        element: (
          <AppRozlozenie
            spodna={NAJOMNIK_SPODNA}
            skupiny={[{ nazov: 'Nájomník', polozky: NAJOMNIK_BOCNA }]}
            rola="Nájomník"
            domov="/najomnik"
            prepnut={{ to: '/app', text: 'Pozrieť ako prenajímateľ' }}
          />
        ),
        errorElement: <ChybaStranky />,
        children: [
          { index: true, element: s(() => import('../features/najomnik/NDomov')) },
          { path: 'platby', element: s(() => import('../features/najomnik/NPlatby')) },
          { path: 'porucha', element: s(() => import('../features/najomnik/NPorucha')) },
          { path: 'spravy', element: s(() => import('../features/najomnik/NSpravy')) },
          { path: 'dokumenty', element: s(() => import('../features/najomnik/NDokumenty')) },
          { path: 'dokumenty/:id', element: s(() => import('../features/zmluvy/DokumentDetail')) },
          { path: 'merace', element: s(() => import('../features/najomnik/NMerace')) },
          { path: 'viac', element: s(() => import('../features/najomnik/NViac')) },
          { path: 'spatna-vazba', element: s(() => import('../features/spatna-vazba/SpatnaVazba')) },
          { path: '*', element: s(() => import('../features/verejne/Nenajdene')) },
        ],
      },
      { path: '*', element: s(() => import('../features/verejne/Nenajdene')) },
    ],
  },
])
