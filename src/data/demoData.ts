/**
 * DEMO DÁTA – všetko je vymyslené. Mená, adresy aj IBAN sú ukážkové.
 * Dátumy sa počítajú od dnešného dňa, aby demo vždy dávalo zmysel
 * (nájomník mešká 6 dní, zmluva končí o 45 dní, byt je voľný 18 dní).
 */
import type {
  Databaza,
  Dokument,
  Merac,
  Odpocet,
  Platba,
  Predpis,
  Uchadzac,
  Vydavok,
  Vyuctovanie,
  Zmluva,
} from '../domain/typy'
import { mesiacZ, posunMesiac, pridajDni, pridajMesiace, rozdielDni } from '../domain/datumy'
import { NAZVY_MERACOV, JEDNOTKY_MERACOV } from '../domain/typy'
import { ILUSTRACIE_MIESTNOSTI } from './ilustracie'
import { vytvorPredpis } from '../domain/vypocty/predpis'
import { zaplateneZalohy } from '../domain/vypocty/vyuctovanie'
import { PRAVNE } from '../config/pravne'
import { SABLONY_SPRAV } from '../sablony/spravy'

export const UKAZKOVY_IBAN = 'SK9509000000000123456789'

export function vytvorDemoData(dnes: string): Databaza {
  const rok = Number(dnes.slice(0, 4))
  const minulyRok = rok - 1
  const tento = mesiacZ(dnes)

  // --- Zmluvy ---
  const koniecBenkova = pridajDni(dnes, 45)
  const splatnostKovac = Math.min(28, Number(pridajDni(dnes, -6).slice(8, 10)))
  const koniecHrasko = pridajDni(dnes, -18)

  const zakladZmluvy = {
    zvierata: 'Chov domácich zvierat len s písomným súhlasom prenajímateľa.',
    fajcenie: 'Fajčenie v byte a na balkóne nie je dovolené.',
    udrzba:
      'Drobné opravy a bežnú údržbu do 50 € hradí nájomca. Väčšie opravy hradí prenajímateľ, nájomca ich bez zbytočného odkladu oznámi.',
    ukoncenie:
      'Nájom možno ukončiť dohodou alebo výpoveďou z dôvodov podľa zákona. Výpovedná lehota je 3 mesiace.',
    dojednania: '',
    stav: 'podpisana' as const,
    vypovednaLehota: 3,
    drobneOpravyDo: 50,
  }

  const zmluvy: Zmluva[] = [
    {
      id: 'z-benkova',
      typ: 'oz',
      bytId: 'b-petrzalka',
      najomnikMeno: 'Lucia Benková',
      najomnikEmail: 'lucia.benkova@example.sk',
      najomnikTelefon: '+421 900 000 101',
      najomnikDatumNarodenia: '1994-05-17',
      najomnikId: 'n-benkova',
      od: pridajMesiace(koniecBenkova, -24),
      do: koniecBenkova,
      najom: 750,
      zalohy: { sluzby: 110, elektrina: 40 },
      splatnostDen: 10,
      zabezpeka: 1500,
      zabezpekaZlozena: pridajMesiace(koniecBenkova, -24),
      pocetOsob: 1,
      ...zakladZmluvy,
      podpisy: [
        {
          kto: 'prenajimatel',
          meno: 'Ing. Marek Hudec',
          cas: `${pridajMesiace(koniecBenkova, -24)}T10:00`,
        },
        {
          kto: 'najomnik',
          meno: 'Lucia Benková',
          cas: `${pridajMesiace(koniecBenkova, -24)}T10:05`,
        },
      ],
      vytvorene: `${pridajMesiace(koniecBenkova, -24)}T09:00`,
    },
    {
      id: 'z-kovac',
      typ: 'oz',
      bytId: 'b-kosice',
      najomnikMeno: 'Peter Kováč',
      najomnikEmail: 'peter.kovac@example.sk',
      najomnikTelefon: '+421 900 000 102',
      najomnikDatumNarodenia: '1989-11-02',
      najomnikId: 'n-kovac',
      od: `${posunMesiac(tento, -14)}-01`,
      najom: 420,
      zalohy: { sluzby: 95, elektrina: 30 },
      splatnostDen: splatnostKovac,
      zabezpeka: 840,
      zabezpekaZlozena: `${posunMesiac(tento, -14)}-01`,
      pocetOsob: 1,
      ...zakladZmluvy,
      podpisy: [
        {
          kto: 'prenajimatel',
          meno: 'Ing. Marek Hudec',
          cas: `${posunMesiac(tento, -14)}-01T15:00`,
        },
        { kto: 'najomnik', meno: 'Peter Kováč', cas: `${posunMesiac(tento, -14)}-01T15:10` },
      ],
      vytvorene: `${posunMesiac(tento, -14)}-01T14:00`,
    },
    {
      id: 'z-hrasko',
      typ: 'oz',
      bytId: 'b-zilina',
      najomnikMeno: 'Tomáš Hraško',
      najomnikEmail: 'tomas.hrasko@example.sk',
      najomnikTelefon: '+421 900 000 103',
      najomnikDatumNarodenia: '1991-02-08',
      najomnikId: 'n-hrasko',
      od: pridajMesiace(koniecHrasko, -30),
      do: koniecHrasko,
      najom: 640,
      zalohy: { sluzby: 140, elektrina: 45 },
      splatnostDen: 15,
      zabezpeka: 1280,
      zabezpekaZlozena: pridajMesiace(koniecHrasko, -30),
      pocetOsob: 2,
      ...zakladZmluvy,
      stav: 'ukoncena',
      podpisy: [],
      vytvorene: `${pridajMesiace(koniecHrasko, -30)}T09:00`,
    },
  ]

  // --- Predpisy a platby ---
  const predpisy: Predpis[] = []
  const platby: Platba[] = []
  const cisla: Record<string, string> = {
    'b-petrzalka': '001',
    'b-kosice': '002',
    'b-zilina': '003',
  }
  const mena: Record<string, string> = {
    'z-benkova': 'BENKOVA LUCIA',
    'z-kovac': 'KOVAC PETER',
    'z-hrasko': 'HRASKO TOMAS',
  }
  let mesiacP = `${minulyRok}-01`
  while (mesiacP <= tento) {
    for (const z of zmluvy) {
      if (mesiacZ(z.od) > mesiacP) continue
      if (z.do && mesiacZ(z.do) < mesiacP) continue
      const p = vytvorPredpis(z, mesiacP, cisla[z.bytId])
      predpisy.push(p)
      if (p.splatnost > dnes) continue
      // Pán Kováč mešká s posledným splatným predpisom
      const posledneSplatnyKovac = z.id === 'z-kovac' && pridajDni(p.splatnost, 31) > dnes
      if (posledneSplatnyKovac) continue
      const posun =
        z.id === 'z-benkova' ? -2 : z.id === 'z-kovac' ? (mesiacP.endsWith('03') ? 4 : 1) : -1
      platby.push({
        id: `pl-${p.id}`,
        datum: pridajDni(p.splatnost, posun),
        suma: p.suma,
        vs: p.vs,
        protistrana: mena[z.id],
        sprava: `Najom ${p.mesiac}`,
        predpisId: p.id,
        zdroj: 'vypis',
      })
    }
    mesiacP = posunMesiac(mesiacP, 1)
  }

  // --- Merače a odpočty ---
  const merace: Merac[] = [
    { id: 'm-p-el', bytId: 'b-petrzalka', typ: 'elektrina', cislo: 'EL-10023' },
    { id: 'm-p-vs', bytId: 'b-petrzalka', typ: 'voda-studena', cislo: 'VS-55120' },
    { id: 'm-p-vt', bytId: 'b-petrzalka', typ: 'voda-tepla', cislo: 'VT-55121' },
    { id: 'm-p-te', bytId: 'b-petrzalka', typ: 'teplo', cislo: 'RT-88010' },
    { id: 'm-k-el', bytId: 'b-kosice', typ: 'elektrina', cislo: 'EL-40211' },
    { id: 'm-k-pl', bytId: 'b-kosice', typ: 'plyn', cislo: 'PL-70033' },
    { id: 'm-k-vs', bytId: 'b-kosice', typ: 'voda-studena', cislo: 'VS-31007' },
    { id: 'm-k-vt', bytId: 'b-kosice', typ: 'voda-tepla', cislo: 'VT-31008' },
    { id: 'm-z-el', bytId: 'b-zilina', typ: 'elektrina', cislo: 'EL-60450' },
    { id: 'm-z-vs', bytId: 'b-zilina', typ: 'voda-studena', cislo: 'VS-61101' },
    { id: 'm-z-vt', bytId: 'b-zilina', typ: 'voda-tepla', cislo: 'VT-61102' },
  ]
  const zaklad: Record<string, [number, number]> = {
    'm-p-el': [18420, 1850],
    'm-p-vs': [412.3, 48],
    'm-p-vt': [233.8, 29],
    'm-p-te': [1240, 980],
    'm-k-el': [9310, 1320],
    'm-k-pl': [2204, 410],
    'm-k-vs': [188.1, 31],
    'm-k-vt': [96.4, 17],
    'm-z-el': [22100, 2100],
    'm-z-vs': [530.2, 62],
    'm-z-vt': [301.5, 38],
  }
  // Stav merača rastie lineárne v čase: 1. 1. minulého roka = štart, 31. 12. = štart + ročná spotreba
  const zaciatokMR = `${minulyRok}-01-01`
  const dlzkaRoka = rozdielDni(zaciatokMR, `${minulyRok}-12-31`)
  const stavMeraca = (meracId: string, d: string) => {
    const [start, rocne] = zaklad[meracId]
    return Math.round((start + (rocne * rozdielDni(zaciatokMR, d)) / dlzkaRoka) * 10) / 10
  }
  const odpocty: Odpocet[] = []
  const protokolKovac = zmluvy[1].od
  for (const m of merace) {
    const body = [`${minulyRok}-01-01`, `${minulyRok}-06-30`, `${minulyRok}-12-31`, `${rok}-06-30`]
    if (m.bytId === 'b-kosice') body.push(protokolKovac)
    for (const d of Array.from(new Set(body)).sort()) {
      if (d > dnes) continue
      odpocty.push({
        id: `o-${m.id}-${d}`,
        meracId: m.id,
        datum: d,
        stav: stavMeraca(m.id, d),
        zadal: d.endsWith('06-30') ? 'najomnik' : 'prenajimatel',
      })
    }
  }
  const meraceProtokolu = merace
    .filter((m) => m.bytId === 'b-kosice')
    .map((m) => `${NAZVY_MERACOV[m.typ]} (č. ${m.cislo}): ${stavMeraca(m.id, protokolKovac).toLocaleString('sk-SK')} ${JEDNOTKY_MERACOV[m.typ]}`)

  // --- Výdavky ---
  const vydavky: Vydavok[] = []
  const fond: Record<string, number> = { 'b-petrzalka': 48, 'b-kosice': 31, 'b-zilina': 42 }
  for (let i = 13; i >= 0; i--) {
    const m = posunMesiac(tento, -i)
    const d = `${m}-05`
    if (d > dnes) continue
    for (const [bytId, suma] of Object.entries(fond)) {
      vydavky.push({
        id: `v-fond-${bytId}-${m}`,
        bytId,
        kategoria: 'fond-oprav',
        popis: 'Fond opráv (trvalý príkaz správcovi domu)',
        suma,
        datum: d,
        bezDokladuOk: true,
      })
    }
    if (i % 3 === 0)
      vydavky.push({
        id: `v-urok-${m}`,
        bytId: 'b-petrzalka',
        kategoria: 'uroky',
        popis: 'Úroky z hypotéky za štvrťrok',
        suma: 612.4,
        datum: d,
        doklad: 'demo',
      })
  }
  const jednorazove: Omit<Vydavok, 'id'>[] = [
    {
      bytId: 'b-petrzalka',
      kategoria: 'poistenie',
      popis: 'Poistenie bytu a domácnosti',
      suma: 96,
      datum: `${rok}-02-14`,
      doklad: 'demo',
    },
    {
      bytId: 'b-kosice',
      kategoria: 'poistenie',
      popis: 'Poistenie bytu',
      suma: 64,
      datum: `${rok}-02-14`,
      doklad: 'demo',
    },
    {
      bytId: 'b-zilina',
      kategoria: 'poistenie',
      popis: 'Poistenie bytu',
      suma: 78,
      datum: `${rok}-02-14`,
      doklad: 'demo',
    },
    {
      bytId: 'b-petrzalka',
      kategoria: 'dan',
      popis: 'Daň z nehnuteľnosti',
      suma: 62.5,
      datum: `${rok}-05-28`,
      doklad: 'demo',
    },
    {
      bytId: 'b-kosice',
      kategoria: 'dan',
      popis: 'Daň z nehnuteľnosti',
      suma: 38.2,
      datum: `${rok}-05-28`,
      doklad: 'demo',
    },
    {
      bytId: 'b-zilina',
      kategoria: 'dan',
      popis: 'Daň z nehnuteľnosti',
      suma: 41.9,
      datum: `${rok}-05-28`,
      doklad: 'demo',
    },
    {
      bytId: 'b-petrzalka',
      kategoria: 'opravy',
      popis: 'Výmena tesnenia v práčke a sifónu',
      suma: 85,
      datum: pridajDni(dnes, -64),
      doklad: 'demo',
      poruchaId: 'p-pracka',
    },
    {
      bytId: 'b-zilina',
      kategoria: 'opravy',
      popis: 'Maľovanie bytu po nájomníkovi',
      suma: 540,
      datum: pridajDni(dnes, -9),
    },
    {
      bytId: 'b-zilina',
      kategoria: 'poplatky',
      popis: 'Topovanie inzerátu',
      suma: 9.9,
      datum: pridajDni(dnes, -16),
      doklad: 'demo',
    },
    {
      bytId: 'b-kosice',
      kategoria: 'opravy',
      popis: 'Servis plynového kotla',
      suma: 75,
      datum: `${rok}-09-18`,
      doklad: 'demo',
    },
  ]
  jednorazove.forEach((v, i) => {
    if (v.datum <= dnes) vydavky.push({ ...v, id: `v-j-${i}` })
  })

  // --- Vyúčtovanie za minulý rok (Petržalka) ---
  const predpisyMR = predpisy.filter(
    (p) => p.zmluvaId === 'z-benkova' && p.mesiac.startsWith(String(minulyRok)),
  )
  const zalohyMR = zaplateneZalohy(predpisyMR, platby)
  const nakladyMR = [
    { typ: 'sluzby' as const, suma: 1251.6 },
    { typ: 'elektrina' as const, suma: 452.3 },
  ]
  const dokumenty: Dokument[] = [
    {
      id: 'd-zmluva-benkova',
      typ: 'zmluva',
      nazov: 'Nájomná zmluva – Lucia Benková',
      bytId: 'b-petrzalka',
      zmluvaId: 'z-benkova',
      vytvorene: zmluvy[0].vytvorene,
      data: {},
      podpisy: zmluvy[0].podpisy,
    },
    {
      id: 'd-zmluva-kovac',
      typ: 'zmluva',
      nazov: 'Nájomná zmluva – Peter Kováč',
      bytId: 'b-kosice',
      zmluvaId: 'z-kovac',
      vytvorene: zmluvy[1].vytvorene,
      data: {},
      podpisy: zmluvy[1].podpisy,
    },
    {
      id: 'd-protokol-kovac',
      typ: 'protokol',
      nazov: 'Preberací protokol – Košice-Sever',
      bytId: 'b-kosice',
      zmluvaId: 'z-kovac',
      vytvorene: `${protokolKovac}T15:30`,
      data: {
        smer: 'odovzdanie',
        datum: protokolKovac,
        stav: 'Byt čistý, vymaľovaný, bez poškodení. Drobné škrabance na parketách pri okne.',
        kluce: '2× vchod, 2× byt, 1× schránka',
        merace: meraceProtokolu,
        inventar: 'Kuchynský kút so sporákom (dobrý), posteľ 140 × 200 (dobrý), šatníková skriňa (dobrý)',
        fotky: [ILUSTRACIE_MIESTNOSTI.izba, ILUSTRACIE_MIESTNOSTI.kuchyna, ILUSTRACIE_MIESTNOSTI.kupelna, ILUSTRACIE_MIESTNOSTI.predsien],
      },
      podpisy: zmluvy[1].podpisy,
    },
    {
      id: 'd-vyuct-benkova',
      typ: 'vyuctovanie',
      nazov: `Vyúčtovanie záloh za rok ${minulyRok} – Petržalka`,
      bytId: 'b-petrzalka',
      zmluvaId: 'z-benkova',
      vytvorene: `${rok}-03-12T18:00`,
      data: { vyuctovanieId: 'vy-benkova' },
      podpisy: [],
    },
  ]

  // --- Uchádzači o Žilinu ---
  const uchadzaci: Uchadzac[] = [
    {
      id: 'u-simkova',
      bytId: 'b-zilina',
      meno: 'Martina Šimková',
      email: 'martina.simkova@example.sk',
      telefon: '+421 900 000 201',
      zdroj: 'Nehnuteľnosti.sk',
      poznamka: 'Pracuje v Žiline, sťahuje sa s partnerom.',
      stav: 'prihlaska',
      vytvorene: `${pridajDni(dnes, -15)}T19:20`,
      terminId: 't-1',
      prihlaska: {
        datumNarodenia: '1996-08-21',
        pocetOsob: 2,
        zvierata: 'Nie',
        fajciar: false,
        zamestnavatel: 'Strojárska firma (ukážka), s. r. o.',
        cistyPrijem: 2850,
        predchadzajuceByvanie: 'Nájom 3 roky, Žilina-Hliny',
        kontaktPredoslehoPrenajimatela: 'p. Novotná, +421 900 000 301',
        nastahovanie: pridajDni(dnes, 14),
        poznamka: 'Môžeme podpísať aj skôr.',
        suhlasGdpr: true,
        odoslane: `${pridajDni(dnes, -3)}T21:04`,
      },
      preverenie: {
        referencia: true,
        potvrdenieOPrijme: false,
        registerUpadcov: true,
        registerExekucii: false,
        osobneOverenie: false,
        poznamka: 'Predošlá prenajímateľka ju chváli.',
      },
    },
    {
      id: 'u-krajci',
      bytId: 'b-zilina',
      meno: 'Daniel Krajčí',
      email: 'daniel.krajci@example.sk',
      telefon: '+421 900 000 202',
      zdroj: 'Bazoš',
      poznamka: 'Má mačku.',
      stav: 'prihlaska',
      vytvorene: `${pridajDni(dnes, -12)}T08:10`,
      terminId: 't-2',
      prihlaska: {
        datumNarodenia: '1999-01-30',
        pocetOsob: 1,
        zvierata: 'Mačka (kastrovaná)',
        fajciar: false,
        zamestnavatel: 'Živnostník – grafik',
        cistyPrijem: 1650,
        predchadzajuceByvanie: 'U rodičov',
        kontaktPredoslehoPrenajimatela: '',
        nastahovanie: pridajDni(dnes, 30),
        poznamka: '',
        suhlasGdpr: true,
        odoslane: `${pridajDni(dnes, -1)}T07:45`,
      },
    },
    {
      id: 'u-hornakova',
      bytId: 'b-zilina',
      meno: 'Eva Horňáková',
      email: 'eva.hornakova@example.sk',
      telefon: '+421 900 000 203',
      zdroj: 'Facebook',
      poznamka: 'Pýtala sa na parkovanie.',
      stav: 'obhliadka',
      vytvorene: `${pridajDni(dnes, -4)}T12:00`,
      terminId: 't-3',
    },
    {
      id: 'u-bielik',
      bytId: 'b-zilina',
      meno: 'Roman Bielik',
      email: 'roman.bielik@example.sk',
      telefon: '+421 900 000 204',
      zdroj: 'Známy',
      poznamka: 'Odporučil ho pán Kováč.',
      stav: 'novy',
      vytvorene: `${pridajDni(dnes, -1)}T16:30`,
    },
    {
      id: 'u-ondrus',
      bytId: 'b-zilina',
      meno: 'Jakub Ondruš',
      email: 'jakub.ondrus@example.sk',
      telefon: '+421 900 000 205',
      zdroj: 'Bazoš',
      poznamka: 'Z predchádzajúceho inzerátu.',
      stav: 'zamietnuty',
      vytvorene: `${pridajDni(dnes, -75)}T10:00`,
      zamietnutyDna: pridajDni(dnes, -60),
    },
  ]

  // --- Vyúčtovanie Kováč za minulý rok (len ak vtedy už býval) ---
  const vyuctovanieKovac: Vyuctovanie[] = []
  if (mesiacZ(protokolKovac) <= `${minulyRok}-12`) {
    const pr = predpisy.filter((p) => p.zmluvaId === 'z-kovac' && p.mesiac.startsWith(String(minulyRok)))
    const zal = zaplateneZalohy(pr, platby)
    vyuctovanieKovac.push({
      id: 'vy-kovac',
      bytId: 'b-kosice',
      zmluvaId: 'z-kovac',
      rok: minulyRok,
      zaplateneZalohy: zal,
      naklady: [
        { typ: 'sluzby', suma: Math.round((zal.sluzby ?? 0) * 0.94 * 100) / 100 },
        { typ: 'elektrina', suma: Math.round((zal.elektrina ?? 0) * 1.12 * 100) / 100 },
      ],
      odpocty: ['m-k-el', 'm-k-vs', 'm-k-vt'].map((meracId) => ({ meracId, zaciatok: stavMeraca(meracId, protokolKovac > zaciatokMR ? protokolKovac : zaciatokMR), koniec: stavMeraca(meracId, `${minulyRok}-12-31`) })),
      vytvorene: `${rok}-03-14T19:00`,
      dokumentId: 'd-vyuct-kovac',
    })
    dokumenty.push({ id: 'd-vyuct-kovac', typ: 'vyuctovanie', nazov: `Vyúčtovanie záloh za rok ${minulyRok} – Košice-Sever`, bytId: 'b-kosice', zmluvaId: 'z-kovac', vytvorene: `${rok}-03-14T19:00`, data: { vyuctovanieId: 'vy-kovac' }, podpisy: [] })
  }
  for (const z of zmluvy.filter((x) => x.stav === 'podpisana')) {
    const podpis = z.podpisy[0]?.cas ?? z.vytvorene
    dokumenty.push(
      { id: `d-gdpr-${z.id}`, typ: 'gdpr-info', nazov: 'Informácia o spracúvaní osobných údajov', bytId: z.bytId, zmluvaId: z.id, vytvorene: podpis, data: {}, podpisy: [] },
      { id: `d-poriadok-${z.id}`, typ: 'domovy-poriadok', nazov: 'Domový poriadok (ukážka)', bytId: z.bytId, zmluvaId: z.id, vytvorene: podpis, data: {}, podpisy: [] },
    )
  }

  return {
    verzia: 1,
    vytvorene: dnes,
    prenajimatel: {
      id: 'pr-hudec',
      meno: 'Ing. Marek Hudec',
      iban: UKAZKOVY_IBAN,
      ibanUkazkovy: true,
      adresa: 'Vrstevnicová 1, 811 01 Bratislava (ukážková adresa)',
      email: 'marek.hudec@example.sk',
      telefon: '+421 900 000 001',
      plan: 'start',
    },
    nehnutelnosti: [
      {
        id: 'nh-ba',
        nazov: 'Bytový dom Petržalka',
        adresa: 'Kopcová 14',
        mesto: 'Bratislava-Petržalka',
      },
      { id: 'nh-ke', nazov: 'Bytový dom Košice-Sever', adresa: 'Údolná 7', mesto: 'Košice-Sever' },
      { id: 'nh-za', nazov: 'Bytový dom Vlčince', adresa: 'Svahová 22', mesto: 'Žilina-Vlčince' },
    ],
    byty: [
      {
        id: 'b-petrzalka',
        nehnutelnostId: 'nh-ba',
        cislo: '001',
        nazov: '2-izbový byt, Petržalka',
        adresa: 'Kopcová 14, byt č. 46',
        mesto: 'Bratislava-Petržalka',
        vymera: 54,
        izby: 2,
        poschodie: 6,
        energetickaTrieda: 'B',
        cenaKupy: 185000,
        miestoPodpisu: 'V Bratislave',
        najom: 750,
        zalohy: { sluzby: 110, elektrina: 40 },
        inventar: [
          { nazov: 'Kuchynská linka so spotrebičmi', pocet: 1, stav: 'dobrý' },
          { nazov: 'Práčka', pocet: 1, stav: 'dobrý' },
          { nazov: 'Manželská posteľ 160 × 200', pocet: 1, stav: 'dobrý' },
          { nazov: 'Rozkladacia pohovka', pocet: 1, stav: 'mierne opotrebovaná' },
          { nazov: 'Jedálenský stôl a 4 stoličky', pocet: 1, stav: 'dobrý' },
        ],
        fotky: ['Obývačka s balkónom', 'Kuchyňa', 'Spálňa', 'Kúpeľňa'],
      },
      {
        id: 'b-kosice',
        nehnutelnostId: 'nh-ke',
        cislo: '002',
        nazov: '1-izbový byt, Košice-Sever',
        adresa: 'Údolná 7, byt č. 12',
        mesto: 'Košice-Sever',
        vymera: 36,
        izby: 1,
        poschodie: 3,
        energetickaTrieda: 'C',
        cenaKupy: 104000,
        miestoPodpisu: 'V Košiciach',
        najom: 420,
        zalohy: { sluzby: 95, elektrina: 30 },
        inventar: [
          { nazov: 'Kuchynský kút so sporákom', pocet: 1, stav: 'dobrý' },
          { nazov: 'Posteľ 140 × 200', pocet: 1, stav: 'dobrý' },
          { nazov: 'Šatníková skriňa', pocet: 1, stav: 'dobrý' },
        ],
        fotky: ['Izba', 'Kuchynský kút', 'Kúpeľňa'],
      },
      {
        id: 'b-zilina',
        nehnutelnostId: 'nh-za',
        cislo: '003',
        nazov: '3-izbový byt, Žilina-Vlčince',
        adresa: 'Svahová 22, byt č. 31',
        mesto: 'Žilina-Vlčince',
        vymera: 68,
        izby: 3,
        poschodie: 4,
        energetickaTrieda: 'B',
        cenaKupy: 142000,
        miestoPodpisu: 'V Žiline',
        najom: 640,
        zalohy: { sluzby: 140, elektrina: 45 },
        volnyOd: koniecHrasko,
        inventar: [
          { nazov: 'Kuchynská linka s umývačkou riadu', pocet: 1, stav: 'nový' },
          { nazov: 'Vstavané skrine', pocet: 2, stav: 'dobrý' },
          { nazov: 'Práčka so sušičkou', pocet: 1, stav: 'dobrý' },
        ],
        fotky: ['Obývačka', 'Detská izba', 'Spálňa', 'Kuchyňa', 'Loggia'],
        inzerat: {
          aktivny: true,
          nadpis: 'Prenájom 3-izbového bytu, Žilina-Vlčince, 68 m²',
          popis:
            'Svetlý 3-izbový byt po kompletnej rekonštrukcii, 4. poschodie s výťahom. Nová kuchyňa s umývačkou, loggia, pivnica. Blízko škola, obchody a MHD.',
          dostupnyOd: dnes,
          zvierata: 'dohodou',
          fajcenie: 'nie',
          zabezpeka: 1280,
          energieOdhad: 185,
          fotky: ['Obývačka', 'Detská izba', 'Spálňa', 'Kuchyňa', 'Loggia'],
          publikovaneNa: ['Nehnuteľnosti.sk', 'Bazoš', 'Facebook'],
        },
      },
    ],
    najomnici: [
      {
        id: 'n-benkova',
        bytId: 'b-petrzalka',
        meno: 'Lucia Benková',
        oslovenie: 'Pani Benková',
        email: 'lucia.benkova@example.sk',
        telefon: '+421 900 000 101',
        datumNarodenia: '1994-05-17',
        zmluvaId: 'z-benkova',
        od: zmluvy[0].od,
        do: zmluvy[0].do,
        aktivny: true,
      },
      {
        id: 'n-kovac',
        bytId: 'b-kosice',
        meno: 'Peter Kováč',
        oslovenie: 'Pán Kováč',
        email: 'peter.kovac@example.sk',
        telefon: '+421 900 000 102',
        datumNarodenia: '1989-11-02',
        zmluvaId: 'z-kovac',
        od: zmluvy[1].od,
        aktivny: true,
      },
      {
        id: 'n-hrasko',
        bytId: 'b-zilina',
        meno: 'Tomáš Hraško',
        oslovenie: 'Pán Hraško',
        email: 'tomas.hrasko@example.sk',
        telefon: '+421 900 000 103',
        datumNarodenia: '1991-02-08',
        zmluvaId: 'z-hrasko',
        od: zmluvy[2].od,
        do: zmluvy[2].do,
        aktivny: false,
      },
    ],
    uchadzaci,
    terminy: [
      {
        id: 't-1',
        bytId: 'b-zilina',
        zaciatok: `${pridajDni(dnes, -10)}T17:00`,
        uchadzacId: 'u-simkova',
      },
      {
        id: 't-2',
        bytId: 'b-zilina',
        zaciatok: `${pridajDni(dnes, -8)}T18:00`,
        uchadzacId: 'u-krajci',
      },
      {
        id: 't-3',
        bytId: 'b-zilina',
        zaciatok: `${pridajDni(dnes, 1)}T17:00`,
        uchadzacId: 'u-hornakova',
      },
      { id: 't-4', bytId: 'b-zilina', zaciatok: `${pridajDni(dnes, 1)}T17:30` },
      { id: 't-5', bytId: 'b-zilina', zaciatok: `${pridajDni(dnes, 2)}T18:00` },
      { id: 't-6', bytId: 'b-zilina', zaciatok: `${pridajDni(dnes, 4)}T10:00` },
    ],
    zmluvy,
    dokumenty,
    predpisy,
    platby,
    pripomienky: [],
    vydavky,
    merace,
    odpocty,
    poruchy: [
      {
        id: 'p-bateria',
        bytId: 'b-kosice',
        kategoria: 'Voda a kanalizácia',
        popis: 'Batéria v kúpeľni kvapká aj po zatvorení, pod umývadlom je mokro.',
        fotky: ['Batéria v kúpeľni'],
        naliehavost: 'stredna',
        kedyDoma: 'Pracovné dni po 16:00',
        stav: 'nova',
        vytvorene: `${pridajDni(dnes, -1)}T20:12`,
      },
      {
        id: 'p-pracka',
        bytId: 'b-petrzalka',
        kategoria: 'Spotrebiče',
        popis: 'Práčka netesní, pod ňou zostáva voda.',
        fotky: [],
        naliehavost: 'vysoka',
        kedyDoma: 'Kedykoľvek po dohode',
        stav: 'hotovo',
        remeselnikId: 'r-mikus',
        cena: 85,
        vytvorene: `${pridajDni(dnes, -66)}T08:30`,
        vydavokId: 'v-j-6',
      },
    ],
    remeselnici: [
      { id: 'r-mikus', meno: 'Ján Mikuš', odbor: 'Inštalatér', telefon: '+421 900 000 401' },
      { id: 'r-fabian', meno: 'Milan Fabian', odbor: 'Elektrikár', telefon: '+421 900 000 402' },
      {
        id: 'r-kollar',
        meno: 'Rastislav Kollár',
        odbor: 'Údržba a drobné opravy',
        telefon: '+421 900 000 403',
      },
    ],
    vyuctovania: [
      {
        id: 'vy-benkova',
        bytId: 'b-petrzalka',
        zmluvaId: 'z-benkova',
        rok: minulyRok,
        zaplateneZalohy: zalohyMR,
        naklady: nakladyMR,
        odpocty: ['m-p-el', 'm-p-vs', 'm-p-vt'].map((meracId) => ({ meracId, zaciatok: stavMeraca(meracId, `${minulyRok}-01-01`), koniec: stavMeraca(meracId, `${minulyRok}-12-31`) })),
        vytvorene: `${rok}-03-12T18:00`,
        dokumentId: 'd-vyuct-benkova',
      },
      ...vyuctovanieKovac,
    ],
    spravy: [
      {
        id: 's-0a',
        bytId: 'b-kosice',
        vlakno: 'n-kovac',
        od: 'prenajimatel',
        text: 'Dobrý deň, pán Kováč, vitajte v byte. Ak by čokoľvek nefungovalo, napíšte mi sem alebo nahláste poruchu v aplikácii.',
        cas: `${protokolKovac}T16:10`,
      },
      {
        id: 's-0b',
        bytId: 'b-kosice',
        vlakno: 'n-kovac',
        od: 'najomnik',
        text: 'Ďakujem, všetko je v poriadku. Kľúče od pivnice mám.',
        cas: `${protokolKovac}T18:42`,
      },
      {
        id: 's-1',
        bytId: 'b-kosice',
        vlakno: 'n-kovac',
        od: 'najomnik',
        text: 'Dobrý deň, v kúpeľni kvapká batéria, nahlásil som to aj cez poruchy. Doma som po 16:00.',
        cas: `${pridajDni(dnes, -1)}T20:15`,
      },
      {
        id: 's-2',
        bytId: 'b-kosice',
        vlakno: 'n-kovac',
        od: 'najomnik',
        text: 'Nájom pošlem tento týždeň, ospravedlňujem sa za meškanie.',
        cas: `${pridajDni(dnes, -1)}T20:17`,
      },
      {
        id: 's-2b',
        bytId: 'b-kosice',
        vlakno: 'n-kovac',
        od: 'prenajimatel',
        text: 'Dobrý deň, ďakujem za správu. Inštalatéra vám dohodnem, ozve sa vám telefonicky. Nájom prosím pošlite s VS z aplikácie, nech sa platba sama spáruje.',
        cas: `${pridajDni(dnes, -1)}T21:02`,
      },
      {
        id: 's-3',
        bytId: 'b-petrzalka',
        vlakno: 'n-benkova',
        od: 'prenajimatel',
        text: 'Dobrý deň, pani Benková, zmluva nám končí o necelé dva mesiace. Chcete pokračovať?',
        cas: `${pridajDni(dnes, -5)}T10:00`,
      },
      {
        id: 's-4',
        bytId: 'b-petrzalka',
        vlakno: 'n-benkova',
        od: 'najomnik',
        text: 'Dobrý deň, áno, rada by som zostala aj ďalší rok.',
        cas: `${pridajDni(dnes, -5)}T12:41`,
      },
      {
        id: 's-4b',
        bytId: 'b-petrzalka',
        vlakno: 'n-benkova',
        od: 'prenajimatel',
        text: 'Výborne, teší ma to. Pripravím dodatok o predĺžení a pošlem vám ho na podpis.',
        cas: `${pridajDni(dnes, -5)}T13:05`,
      },
      {
        id: 's-5',
        bytId: 'b-zilina',
        vlakno: 'u-simkova',
        od: 'uchadzac',
        text: 'Ďakujem za obhliadku, prihlášku som poslala.',
        cas: `${pridajDni(dnes, -3)}T21:06`,
      },
    ],
    aktivity: [
      {
        id: 'a-1',
        kto: 'Ing. Marek Hudec',
        akcia: 'Zverejnil inzerát pre byt Žilina-Vlčince',
        cas: `${pridajDni(dnes, -17)}T09:12`,
      },
      {
        id: 'a-2',
        kto: 'Ing. Marek Hudec',
        akcia: 'Importoval výpis z banky (8 platieb)',
        cas: `${pridajDni(dnes, -14)}T19:40`,
      },
      {
        id: 'a-3',
        kto: 'Zuzana Hudecová',
        akcia: 'Zapísala výdavok „Maľovanie bytu po nájomníkovi“',
        cas: `${pridajDni(dnes, -9)}T17:05`,
      },
      {
        id: 'a-4',
        kto: 'Peter Kováč (nájomník)',
        akcia: 'Nahlásil poruchu „Batéria v kúpeľni“',
        cas: `${pridajDni(dnes, -1)}T20:12`,
      },
    ],
    spatnaVazba: [],
    tim: [
      {
        id: 't-hudec',
        meno: 'Ing. Marek Hudec',
        email: 'marek.hudec@example.sk',
        rola: 'vlastnik',
        prava: ['vsetko'],
      },
      {
        id: 't-hudecova',
        meno: 'Zuzana Hudecová',
        email: 'zuzana.hudecova@example.sk',
        rola: 'spolumajitel',
        prava: ['byty', 'platby', 'naklady', 'udrzba'],
      },
    ],
    sablony: SABLONY_SPRAV.map((s) => ({ ...s })),
    nastavenia: {
      pripomienkaPredSplatnostou: true,
      pripomienkaPoSplatnosti: true,
      dniPred: 3,
      dniPo: 5,
      urokPercent: PRAVNE.urokZOmeskaniaPredvolenyPercent,
      upozorneniaEmail: true,
      tema: 'svetla',
    },
    skryteUlohy: [],
  }
}
