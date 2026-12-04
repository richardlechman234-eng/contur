/**
 * VZOROVÉ TEXTY DOKUMENTOV
 * ⚠ Vzorový text. Pred použitím ho dajte skontrolovať advokátovi.
 * Odkazy na predpisy sú v config/pravne.ts (bez presných paragrafov, kým ich neoverí advokát).
 */
import type { Byt, Databaza, Dokument, Zmluva } from '../domain/typy'
import { NAZVY_ZALOH, type TypZalohy } from '../domain/typy'
import { PRAVNE } from '../config/pravne'
import { datum, eur } from '../domain/format'

/** Dátum zmluvy = dátum podpisu (posledný podpis), inak dátum vytvorenia. */
export function datumPodpisu(z: Pick<Zmluva, 'podpisy' | 'vytvorene'>): string {
  const casy = z.podpisy.map((p) => p.cas).sort()
  return (casy[casy.length - 1] ?? z.vytvorene).slice(0, 10)
}

/** „2-izbový byt, Kopcová 14, byt č. 46, Bratislava-Petržalka“ – mesto len raz */
export function opisBytu(byt?: Byt): string {
  if (!byt) return '…'
  return `${byt.izby}-izbový byt, ${byt.adresa}, ${byt.mesto}`
}

function osoby(n: number) {
  return n === 1 ? '1 osoba' : n < 5 ? `${n} osoby` : `${n} osôb`
}

export interface Clanok {
  nadpis?: string
  odseky: string[]
}

function strany(db: Databaza, z: Zmluva): Clanok {
  const p = db.prenajimatel
  return {
    nadpis: 'Zmluvné strany',
    odseky: [
      `Prenajímateľ: ${p.firma ? `${p.firma}, IČO ${p.ico ?? '…'}` : p.meno}, adresa: ${p.adresa}, e-mail: ${p.email}, telefón: ${p.telefon}, číslo účtu (IBAN): ${p.iban}.`,
      `Nájomca: ${z.najomnikMeno}, dátum narodenia: ${datum(z.najomnikDatumNarodenia)}, e-mail: ${z.najomnikEmail}, telefón: ${z.najomnikTelefon}. Totožnosť nájomcu overil prenajímateľ osobne pri podpise.`,
    ],
  }
}

export function textZmluvy(db: Databaza, z: Zmluva): Clanok[] {
  const byt = db.byty.find((b) => b.id === z.bytId)
  const typ = PRAVNE.typyNajmu[z.typ]
  const zalohy = (Object.entries(z.zalohy) as [TypZalohy, number][]).filter(([, s]) => s > 0)
  const spolu = z.najom + zalohy.reduce((s, [, v]) => s + v, 0)
  return [
    {
      odseky: [
        `Zmluvné strany uzatvárajú túto zmluvu o nájme bytu podľa predpisu: ${typ.predpis}.`,
      ],
    },
    strany(db, z),
    {
      nadpis: 'Predmet nájmu',
      odseky: [
        `Prenajímateľ prenecháva nájomcovi do užívania byt: ${opisBytu(byt)}, výmera ${byt?.vymera ?? ''} m², ${byt?.poschodie ?? ''}. poschodie.`,
        ...(z.pocetOsob ? [`Byt bude užívať ${osoby(z.pocetOsob)} vrátane nájomcu. Zmenu počtu osôb nájomca oznámi prenajímateľovi.`] : []),
        'Súčasťou nájmu je vybavenie uvedené v preberacom protokole, ktorý je prílohou tejto zmluvy.',
      ],
    },
    {
      nadpis: 'Doba nájmu',
      odseky: [
        z.do
          ? `Nájom sa uzatvára na dobu určitú od ${datum(z.od)} do ${datum(z.do)}.`
          : `Nájom sa uzatvára na dobu neurčitú od ${datum(z.od)}.`,
      ],
    },
    {
      nadpis: 'Nájomné a zálohy za služby',
      odseky: [
        `Nájomné je ${eur(z.najom)} mesačne.`,
        ...(zalohy.length
          ? [
              `Zálohy za služby spojené s užívaním bytu: ${zalohy.map(([t, s]) => `${NAZVY_ZALOH[t].toLowerCase()} ${eur(s)}`).join(', ')}.`,
            ]
          : []),
        `Spolu ${eur(spolu)} mesačne, splatné vždy do ${z.splatnostDen}. dňa príslušného mesiaca na účet prenajímateľa ${db.prenajimatel.iban} s variabilným symbolom uvedeným v predpise platieb.`,
        'Zálohy prenajímateľ raz ročne vyúčtuje podľa skutočných nákladov. Preplatok vráti a nedoplatok nájomca uhradí do 30 dní od doručenia vyúčtovania.',
      ],
    },
    {
      nadpis: 'Zábezpeka',
      odseky: [
        `Nájomca zloží pri podpise zmluvy zábezpeku ${eur(z.zabezpeka)}. Zábezpeka slúži na úhradu nezaplateného nájomného, služieb a škôd na byte.`,
        'Prenajímateľ vráti zábezpeku alebo jej nespotrebovanú časť po skončení nájmu a odovzdaní bytu, spolu s vyúčtovaním.',
      ],
    },
    {
      nadpis: 'Práva a povinnosti',
      odseky: [
        z.udrzba,
        z.zvierata,
        z.fajcenie,
        'Nájomca nesmie byt prenechať do podnájmu bez písomného súhlasu prenajímateľa.',
        'Prenajímateľ môže byt navštíviť po predchádzajúcej dohode s nájomcom, spravidla s oznámením aspoň 2 dni vopred.',
      ],
    },
    {
      nadpis: 'Skončenie nájmu',
      odseky: [
        z.ukoncenie,
        'Pri skončení nájmu nájomca odovzdá byt v stave, v akom ho prevzal, s prihliadnutím na obvyklé opotrebenie. O odovzdaní sa spíše preberací protokol.',
      ],
    },
    ...(z.dojednania.trim()
      ? [{ nadpis: 'Osobitné dojednania', odseky: [z.dojednania.trim()] }]
      : []),
    {
      nadpis: 'Záverečné ustanovenia',
      odseky: [
        'Zmluvu možno meniť len písomnými dodatkami podpísanými oboma stranami.',
        'Prenajímateľ spracúva osobné údaje nájomcu na účely plnenia tejto zmluvy a zákonných povinností. Podrobnosti sú v dokumente Informácia o spracúvaní osobných údajov, ktorý nájomca dostal pred podpisom.',
        'Zmluva je vyhotovená v dvoch rovnopisoch, každá strana dostane jeden.',
      ],
    },
    { odseky: [`${byt?.miestoPodpisu ?? 'V …'} dňa ${datum(datumPodpisu(z))}`] },
  ]
}

export const NAZVY_DOKUMENTOV: Record<Dokument['typ'], string> = {
  zmluva: 'Nájomná zmluva',
  protokol: 'Preberací protokol',
  dodatok: 'Dodatok k nájomnej zmluve',
  vypoved: 'Výpoveď z nájmu',
  'vratenie-zabezpeky': 'Potvrdenie o vrátení zábezpeky',
  vyuctovanie: 'Vyúčtovanie záloh',
  'potvrdenie-platby': 'Potvrdenie o platbe',
  'gdpr-info': 'Informácia o spracúvaní osobných údajov',
  'domovy-poriadok': 'Domový poriadok',
  nahrany: 'Nahraný dokument',
}

const s = (v: unknown) => (v === undefined || v === null || v === '' ? '…' : String(v))

/** Text ostatných dokumentov podľa typu. */
export function textDokumentu(db: Databaza, d: Dokument, z?: Zmluva, byt?: Byt): Clanok[] {
  const x = d.data
  const uvod: Clanok = {
    odseky: [
      `Prenajímateľ: ${db.prenajimatel.meno}. Nájomca: ${z?.najomnikMeno ?? '…'}.`,
      `Byt: ${opisBytu(byt)}.${z ? ` Nájomná zmluva zo dňa ${datum(datumPodpisu(z))}.` : ''}`,
    ],
  }
  switch (d.typ) {
    case 'protokol':
      return [
        uvod,
        {
          nadpis: 'Odovzdanie a prevzatie',
          odseky: [
            `Dňa ${datum(String(x.datum))} ${x.smer === 'vratenie' ? 'nájomca odovzdal prenajímateľovi' : 'prenajímateľ odovzdal nájomcovi'} byt.`,
          ],
        },
        { nadpis: 'Stav bytu', odseky: [s(x.stav)] },
        { nadpis: 'Inventár', odseky: [s(x.inventar)] },
        { nadpis: 'Stavy meračov', odseky: Array.isArray(x.merace) ? x.merace : [s(x.merace)] },
        { nadpis: 'Kľúče', odseky: [s(x.kluce)] },
        ...(Array.isArray(x.fotky) && x.fotky.length
          ? [{ nadpis: 'Fotodokumentácia', odseky: [`Priložených fotiek: ${x.fotky.length}.`] }]
          : []),
        { odseky: ['Strany potvrdzujú, že stav bytu zodpovedá tomuto protokolu.'] },
      ]
    case 'dodatok':
      return [
        uvod,
        x.zmena === 'predlzenie'
          ? {
              nadpis: 'Predmet dodatku',
              odseky: [
                `Zmluvné strany sa dohodli, že doba nájmu sa predlžuje do ${datum(String(x.novyKoniec))}.`,
              ],
            }
          : {
              nadpis: 'Predmet dodatku',
              odseky: [
                `Zmluvné strany sa dohodli, že od ${datum(String(x.odDatum))} je výška nájomného ${eur(Number(x.novyNajom))} mesačne.`,
                s(x.dovod) !== '…' ? `Dôvod: ${x.dovod}` : '',
              ].filter(Boolean),
            },
        {
          odseky: [
            'Ostatné ustanovenia nájomnej zmluvy zostávajú nezmenené. Dodatok nadobúda platnosť dňom podpisu oboma stranami.',
          ],
        },
      ]
    case 'vypoved':
      return [
        uvod,
        {
          nadpis: 'Výpoveď',
          odseky: [
            `Prenajímateľ týmto vypovedá nájom bytu z dôvodu: ${s(x.dovod)}.`,
            `Výpovedná lehota je ${s(x.lehota)} mesiace a začína plynúť prvým dňom mesiaca nasledujúceho po doručení výpovede.`,
            'Dôvody výpovede a dĺžku lehoty musí overiť advokát podľa typu nájmu a aktuálneho znenia zákona.',
          ],
        },
        { odseky: [`Výpoveď bola doručená dňa ${datum(String(x.datumDorucenia))}.`] },
      ]
    case 'vratenie-zabezpeky': {
      const zab = Number(x.zabezpeka) || 0
      const zap = Number(x.zapocitane) || 0
      return [
        uvod,
        {
          nadpis: 'Zábezpeka',
          odseky: [
            `Zložená zábezpeka: ${eur(zab)}.`,
            `Započítané (nedoplatky, škody): ${eur(zap)}${x.dovodZapoctu ? ` – ${x.dovodZapoctu}` : ''}.`,
            `Vrátené nájomcovi: ${eur(zab - zap)} dňa ${datum(String(x.datum))}.`,
          ],
        },
        {
          odseky: [
            'Nájomca svojím podpisom potvrdzuje prevzatie uvedenej sumy a strany nemajú voči sebe ďalšie nároky zo zábezpeky.',
          ],
        },
      ]
    }
    case 'gdpr-info':
      return [
        { odseky: [`Prevádzkovateľ: ${db.prenajimatel.meno}, ${db.prenajimatel.adresa}, ${db.prenajimatel.email}.`] },
        { nadpis: 'Na čo údaje používame', odseky: ['Na uzavretie a plnenie nájomnej zmluvy, predpis a evidenciu platieb, vyúčtovanie služieb, riešenie porúch a plnenie daňových a účtovných povinností.'] },
        { nadpis: 'Aké údaje', odseky: ['Meno, dátum narodenia, kontaktné údaje, údaje o platbách, odpočty meračov a komunikáciu. Rodné číslo ani kópiu dokladu totožnosti nespracúvame.'] },
        { nadpis: 'Ako dlho', odseky: ['Počas trvania nájmu a potom len po dobu, ktorú vyžadujú účtovné a daňové predpisy. Ostatné údaje vymažeme po skončení nájmu a vyrovnaní.'] },
        { nadpis: 'Kto ďalší ich spracúva', odseky: ['Poskytovateľ aplikácie Nájomko ako sprostredkovateľ (údaje uložené v EÚ). [Doplniť zoznam spracovateľov.]'] },
        { nadpis: 'Vaše práva', odseky: ['Prístup, oprava, vymazanie, obmedzenie spracúvania, prenosnosť a námietka. Sťažnosť môžete podať na Úrad na ochranu osobných údajov SR.'] },
      ]
    case 'domovy-poriadok':
      return [
        { odseky: ['Ukážka. Platí domový poriadok, ktorý schválili vlastníci bytov v dome.'] },
        { nadpis: 'Nočný kľud', odseky: ['Od 22:00 do 6:00 sa v dome správame potichu.'] },
        { nadpis: 'Spoločné priestory', odseky: ['Na chodbách neodkladáme veci. Bicykle a kočíky patria do kočikárne.'] },
        { nadpis: 'Odpad', odseky: ['Odpad triedime do kontajnerov pri dome. Veľkorozmerný odpad sa vyváža podľa harmonogramu mesta.'] },
        { nadpis: 'Fajčenie', odseky: ['V spoločných priestoroch domu sa nefajčí.'] },
      ]
    default:
      return [uvod]
  }
}
