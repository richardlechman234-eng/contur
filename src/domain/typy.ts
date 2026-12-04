/**
 * Dátový model Nájomko.
 * Dátumy sú reťazce ISO "RRRR-MM-DD", časy ISO "RRRR-MM-DDTHH:mm".
 * Sumy sú v eurách ako čísla (2 desatinné miesta).
 */
import type { TypNajmu } from '../config/pravne'

export type Id = string

export interface Prenajimatel {
  id: Id
  meno: string
  firma?: string
  ico?: string
  iban: string
  ibanUkazkovy: boolean
  adresa: string
  email: string
  telefon: string
  plan: 'zdarma' | 'start' | 'plus'
}

export interface Nehnutelnost {
  id: Id
  nazov: string
  adresa: string
  mesto: string
}

export type TypZalohy = 'sluzby' | 'elektrina' | 'plyn' | 'voda' | 'teplo'
export const NAZVY_ZALOH: Record<TypZalohy, string> = {
  sluzby: 'Služby spojené s bývaním',
  elektrina: 'Elektrina',
  plyn: 'Plyn',
  voda: 'Voda',
  teplo: 'Teplo',
}

export interface PolozkaInventara {
  nazov: string
  pocet: number
  stav: string
}

export interface Inzerat {
  aktivny: boolean
  nadpis: string
  popis: string
  dostupnyOd: string
  zvierata: 'ano' | 'nie' | 'dohodou'
  fajcenie: 'ano' | 'nie'
  zabezpeka: number
  energieOdhad: number
  fotky: string[]
  publikovaneNa: string[]
}

export type StavBytu = 'obsadeny' | 'volny' | 'inzerat'

export interface Byt {
  id: Id
  nehnutelnostId: Id
  cislo: string // krátke číslo do variabilného symbolu, napr. "001"
  nazov: string
  adresa: string
  mesto: string
  vymera: number
  izby: number
  poschodie: number
  energetickaTrieda: string
  cenaKupy: number
  /** „V Košiciach“ – miesto podpisu v zmluvách */
  miestoPodpisu?: string
  najom: number
  zalohy: Partial<Record<TypZalohy, number>>
  volnyOd?: string
  inventar: PolozkaInventara[]
  fotky: string[] // ilustrácie (popisy), nie skutočné fotky
  inzerat?: Inzerat
}

export interface Najomnik {
  id: Id
  bytId: Id
  meno: string
  oslovenie: string // "Pán Kováč"
  email: string
  telefon: string
  datumNarodenia: string
  zmluvaId?: Id
  od: string
  do?: string
  aktivny: boolean
}

export type StavUchadzaca = 'novy' | 'obhliadka' | 'prihlaska' | 'zamietnuty' | 'vybrany'
export type ZdrojUchadzaca = 'Nehnuteľnosti.sk' | 'Bazoš' | 'Facebook' | 'Známy' | 'Iné'

export interface Prihlaska {
  datumNarodenia: string
  pocetOsob: number
  zvierata: string
  fajciar: boolean
  zamestnavatel: string
  cistyPrijem: number
  predchadzajuceByvanie: string
  kontaktPredoslehoPrenajimatela: string
  nastahovanie: string
  poznamka: string
  suhlasGdpr: boolean
  odoslane: string
}

export interface Preverenie {
  referencia: boolean
  potvrdenieOPrijme: boolean
  registerUpadcov: boolean
  registerExekucii: boolean
  osobneOverenie: boolean
  poznamka: string
}

export interface Uchadzac {
  id: Id
  bytId: Id
  meno: string
  email: string
  telefon: string
  zdroj: ZdrojUchadzaca
  poznamka: string
  stav: StavUchadzaca
  vytvorene: string
  terminId?: Id
  prihlaska?: Prihlaska
  preverenie?: Preverenie
  zamietnutyDna?: string
}

export interface TerminObhliadky {
  id: Id
  bytId: Id
  zaciatok: string // ISO čas
  uchadzacId?: Id
}

export type StavZmluvy = 'navrh' | 'podpisana' | 'ukoncena'

export interface Podpis {
  kto: 'prenajimatel' | 'najomnik'
  meno: string
  cas: string
}

export interface Zmluva {
  id: Id
  typ: TypNajmu
  bytId: Id
  najomnikMeno: string
  najomnikEmail: string
  najomnikTelefon: string
  najomnikDatumNarodenia: string
  uchadzacId?: Id
  najomnikId?: Id
  od: string
  do?: string // prázdne = na dobu neurčitú
  najom: number
  zalohy: Partial<Record<TypZalohy, number>>
  splatnostDen: number
  zabezpeka: number
  zabezpekaZlozena?: string
  pocetOsob?: number
  vypovednaLehota?: number // mesiace
  drobneOpravyDo?: number // €
  zvierata: string
  fajcenie: string
  udrzba: string
  ukoncenie: string
  dojednania: string
  stav: StavZmluvy
  podpisy: Podpis[]
  vytvorene: string
}

export type TypDokumentu =
  | 'zmluva'
  | 'protokol'
  | 'dodatok'
  | 'vypoved'
  | 'vratenie-zabezpeky'
  | 'vyuctovanie'
  | 'potvrdenie-platby'
  | 'gdpr-info'
  | 'domovy-poriadok'
  | 'nahrany'

export interface Dokument {
  id: Id
  typ: TypDokumentu
  nazov: string
  bytId: Id
  zmluvaId?: Id
  vytvorene: string
  data: Record<string, string | number | boolean | string[]>
  podpisy: Podpis[]
  nahral?: 'prenajimatel' | 'najomnik'
}

export interface PolozkaPredpisu {
  nazov: string
  suma: number
  typ: 'najom' | TypZalohy
}

export interface Predpis {
  id: Id
  zmluvaId: Id
  bytId: Id
  najomnikId?: Id
  mesiac: string // "RRRR-MM"
  polozky: PolozkaPredpisu[]
  suma: number
  splatnost: string
  vs: string
  /** nájomník oznámil, že zaplatil (čaká na potvrdenie prenajímateľom) */
  oznameneZaplatenie?: string
}

export interface Platba {
  id: Id
  datum: string
  suma: number
  vs: string
  protistrana: string
  sprava: string
  predpisId?: Id
  zdroj: 'rucne' | 'vypis'
}

export interface Pripomienka {
  id: Id
  predpisId: Id
  kanal: 'email' | 'sms'
  text: string
  cas: string
  automaticka: boolean
  druh?: 'pred' | 'po' | 'rucna'
}

export type KategoriaVydavku =
  'opravy' | 'fond-oprav' | 'poistenie' | 'energie' | 'dan' | 'uroky' | 'poplatky' | 'ine'

export const NAZVY_KATEGORII: Record<KategoriaVydavku, string> = {
  opravy: 'Opravy a údržba',
  'fond-oprav': 'Fond opráv',
  poistenie: 'Poistenie',
  energie: 'Energie a služby',
  dan: 'Daň z nehnuteľnosti',
  uroky: 'Úroky z hypotéky',
  poplatky: 'Poplatky',
  ine: 'Iné',
}

export interface Vydavok {
  id: Id
  bytId: Id
  kategoria: KategoriaVydavku
  popis: string
  suma: number
  datum: string
  doklad?: string // dataURL náhľadu
  bezDokladuOk?: boolean
  poruchaId?: Id
}

export type TypMeraca = 'elektrina' | 'plyn' | 'voda-studena' | 'voda-tepla' | 'teplo'
export const NAZVY_MERACOV: Record<TypMeraca, string> = {
  elektrina: 'Elektrina',
  plyn: 'Plyn',
  'voda-studena': 'Studená voda',
  'voda-tepla': 'Teplá voda',
  teplo: 'Teplo',
}
export const JEDNOTKY_MERACOV: Record<TypMeraca, string> = {
  elektrina: 'kWh',
  plyn: 'm³',
  'voda-studena': 'm³',
  'voda-tepla': 'm³',
  teplo: 'dielikov',
}

export interface Merac {
  id: Id
  bytId: Id
  typ: TypMeraca
  cislo: string
}

export interface Odpocet {
  id: Id
  meracId: Id
  datum: string
  stav: number
  fotka?: string
  zadal: 'prenajimatel' | 'najomnik'
}

export type StavPoruchy = 'nova' | 'riesi-sa' | 'caka-na-diel' | 'hotovo'
export const NAZVY_STAVOV_PORUCHY: Record<StavPoruchy, string> = {
  nova: 'Nová',
  'riesi-sa': 'Rieši sa',
  'caka-na-diel': 'Čaká na diel',
  hotovo: 'Hotovo',
}

export interface Porucha {
  id: Id
  bytId: Id
  kategoria: string
  popis: string
  fotky: string[]
  naliehavost: 'nizka' | 'stredna' | 'vysoka'
  kedyDoma: string
  stav: StavPoruchy
  remeselnikId?: Id
  cena?: number
  vytvorene: string
  vydavokId?: Id
}

export interface Remeselnik {
  id: Id
  meno: string
  odbor: string
  telefon: string
}

export interface NakladVyuctovania {
  typ: TypZalohy
  suma: number
}

export interface Vyuctovanie {
  id: Id
  bytId: Id
  zmluvaId: Id
  rok: number
  zaplateneZalohy: Partial<Record<TypZalohy, number>>
  naklady: NakladVyuctovania[]
  odpocty: { meracId: Id; zaciatok: number; koniec: number }[]
  vytvorene: string
  dokumentId?: Id
}

export interface Sprava {
  id: Id
  bytId: Id
  vlakno: string // id nájomníka alebo uchádzača
  od: 'prenajimatel' | 'najomnik' | 'uchadzac'
  text: string
  cas: string
}

export interface ZaznamAktivity {
  id: Id
  kto: string
  akcia: string
  cas: string
}

export interface SpatnaVazba {
  id: Id
  text: string
  hodnotenie?: number
  rola: string
  cas: string
}

export interface ClenTimu {
  id: Id
  meno: string
  email: string
  rola: 'vlastnik' | 'spolumajitel' | 'spravca'
  prava: string[]
}

export interface SablonaSpravy {
  id: string
  nazov: string
  text: string
}

export interface Nastavenia {
  pripomienkaPredSplatnostou: boolean
  pripomienkaPoSplatnosti: boolean
  dniPred: number
  dniPo: number
  urokPercent: number
  upozorneniaEmail: boolean
  tema: 'svetla' | 'tmava'
}

export interface Databaza {
  verzia: number
  vytvorene: string
  prenajimatel: Prenajimatel
  nehnutelnosti: Nehnutelnost[]
  byty: Byt[]
  najomnici: Najomnik[]
  uchadzaci: Uchadzac[]
  terminy: TerminObhliadky[]
  zmluvy: Zmluva[]
  dokumenty: Dokument[]
  predpisy: Predpis[]
  platby: Platba[]
  pripomienky: Pripomienka[]
  vydavky: Vydavok[]
  merace: Merac[]
  odpocty: Odpocet[]
  poruchy: Porucha[]
  remeselnici: Remeselnik[]
  vyuctovania: Vyuctovanie[]
  spravy: Sprava[]
  aktivity: ZaznamAktivity[]
  spatnaVazba: SpatnaVazba[]
  tim: ClenTimu[]
  sablony: SablonaSpravy[]
  nastavenia: Nastavenia
  skryteUlohy: string[]
}
