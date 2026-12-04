// End-to-end tok dema na mobile (390 px):
// inzerát → rezervácia obhliadky → prihláška → schválenie → zmluva → podpis → protokol
// → predpis s QR → zaplatenie → porucha → vyúčtovanie → daňový prehľad.
import { chromium } from 'playwright-core'

const base = process.argv[2] ?? 'http://localhost:5191/najomko/'
const browser = await chromium.launch({ channel: 'chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
await ctx.addInitScript(() => { localStorage.setItem('najomko-prehliadka', '1'); localStorage.setItem('najomko-info-sukromie', '1') })
const page = await ctx.newPage()
const chyby = []
page.on('console', (m) => m.type() === 'error' && chyby.push(m.text()))
page.on('pageerror', (e) => chyby.push(e.message))
const krok = (t) => console.log('✓', t)
const ist = async (c) => { await page.goto(`${base}#${c}`); await page.waitForSelector('h1') }
const dialog = () => page.locator('dialog[open]')

try {
  // čistý štart
  await ist('/app')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.waitForSelector('h1')

  // 1. inzerát
  await ist('/app/inzerat?byt=b-zilina')
  await page.getByRole('button', { name: 'Uložiť zmeny' }).click()
  await page.getByText('Inzerát je aktívny').waitFor()
  krok('inzerát uložený a aktívny')

  // 2. verejná stránka – rezervácia obhliadky
  await ist('/byt/b-zilina')
  await page.locator('input[name=termin]').first().check()
  await page.getByLabel('Meno a priezvisko').fill('Jana Testová')
  await page.getByLabel('E-mail').fill('jana.testova@example.sk')
  await page.getByLabel('Telefón').fill('+421 900 111 222')
  await page.getByRole('button', { name: 'Rezervovať obhliadku' }).click()
  await page.getByText('Termín je rezervovaný').waitFor()
  krok('záujemca si rezervoval obhliadku')

  // 3. prihláška
  await ist('/prihlaska/b-zilina')
  await page.getByRole('button', { name: 'Odoslať prihlášku' }).click()
  await page.getByText(/Skontrolujte \d+ pol/).waitFor()
  await page.getByLabel('Meno a priezvisko').fill('Jana Testová')
  await page.getByLabel('Dátum narodenia').fill('1995-03-14')
  await page.getByLabel('E-mail').fill('jana.testova@example.sk')
  await page.getByLabel('Telefón').fill('+421 900 111 222')
  await page.getByLabel('Dátum nasťahovania').fill('2027-01-01')
  await page.getByLabel(/Čistý mesačný príjem/).fill('2 600')
  await page.getByLabel(/Súhlasím/).check()
  await page.getByRole('button', { name: 'Odoslať prihlášku' }).click()
  await page.getByText('Prihláška je odoslaná').waitFor()
  krok('prihláška odoslaná (validácia funguje)')

  // 4. schválenie
  await ist('/app/prihlasky?byt=b-zilina')
  const karta = page.locator('li', { hasText: 'Jana Testová' }).first()
  await karta.getByText(/\d+ %/).first().waitFor()
  await karta.getByRole('button', { name: 'Schváliť' }).click()
  await page.waitForURL(/zmluvy\/nova/)
  krok('uchádzač schválený → sprievodca zmluvou')

  // 5. sprievodca zmluvou
  for (let i = 0; i < 6; i++) await page.getByRole('button', { name: 'Ďalej' }).click()
  await page.getByText('Zmluva o nájme bytu').waitFor()
  await page.getByRole('button', { name: 'Uložiť návrh zmluvy' }).click()
  await page.waitForURL(/zmluvy\/z-/)
  krok('návrh zmluvy vytvorený')

  // 6. podpis oboch strán
  await page.getByRole('button', { name: 'Podpísať ako prenajímateľ' }).click()
  await dialog().getByRole('button', { name: 'Podpísať' }).click()
  await page.getByRole('button', { name: 'Podpísať ako nájomca' }).click()
  await dialog().getByRole('button', { name: 'Podpísať' }).click()
  await page.getByText('Ďalší krok: preberací protokol').waitFor()
  krok('zmluva podpísaná, vznikol nájomník')

  // 7. preberací protokol
  await page.getByRole('button', { name: 'Preberací protokol' }).click()
  await dialog().getByRole('button', { name: 'Vytvoriť dokument' }).click()
  await page.waitForURL(/dokumenty\/d-/)
  await page.getByRole('button', { name: 'Podpísať ako prenajímateľ' }).click()
  await dialog().getByRole('button', { name: 'Podpísať' }).click()
  krok('preberací protokol vytvorený a podpísaný')

  // 8. prvý predpis s QR a zaplatenie
  await ist('/app/platby?m=2027-01')
  await page.getByRole('button', { name: /Jana Testová/ }).click()
  await dialog().locator('svg').first().waitFor()
  const qr = await dialog().getByRole('img', { name: /QR kód PAY by square/ }).count()
  if (!qr) throw new Error('QR kód chýba')
  await dialog().getByRole('button', { name: 'Potvrdiť platbu' }).click()
  await dialog().getByRole('button', { name: 'Zapísať platbu' }).click()
  await dialog().getByText('Zaplatené').first().waitFor()
  await page.keyboard.press('Escape')
  krok('predpis s QR PAY by square, platba zapísaná')

  // 9. porucha z portálu nájomníka → priradenie → cena do výdavkov
  await ist('/najomnik/viac')
  const vyber = page.getByLabel('Pozerať portál ako nájomník')
  await vyber.selectOption({ label: 'Jana Testová' })
  await ist('/najomnik/porucha')
  await page.getByLabel('Popis').fill('Nefunguje zásuvka v kuchyni pri linke.')
  await page.getByLabel('Kedy ste doma').fill('Po 17:00')
  await page.getByRole('button', { name: 'Odoslať prenajímateľovi' }).click()
  await page.getByText('Porucha je nahlásená').waitFor()
  await ist('/app/udrzba')
  await page.getByRole('button', { name: /Nefunguje zásuvka/ }).click()
  await dialog().getByLabel('Stav').selectOption('hotovo')
  await dialog().getByLabel('Remeselník').selectOption({ index: 2 })
  await dialog().getByLabel('Cena opravy (€)').fill('45')
  await dialog().getByRole('button', { name: 'Uložiť' }).click()
  await page.getByText('Cena je zapísaná aj vo výdavkoch').waitFor()
  krok('porucha nahlásená, vyriešená, cena vo výdavkoch')

  // 10. vyúčtovanie (Kováč, minulý rok)
  const rok = new Date().getFullYear() // minulý rok má v deme hotové vyúčtovanie
  await ist(`/app/vyuctovanie?z=z-kovac&rok=${rok}`)
  for (const pole of await page.getByLabel(/\(€\)$/).all()) await pole.fill('1000')
  await page.getByRole('button', { name: 'Uložiť bez zmeny záloh' }).click()
  await page.getByRole('link', { name: 'Otvoriť PDF' }).click()
  await page.getByText(/Preplatok|Nedoplatok/).first().waitFor()
  krok('vyúčtovanie vytvorené, PDF náhľad')

  // 11. daňový prehľad
  await ist('/app/naklady')
  await page.getByRole('tab', { name: 'Daňový prehľad' }).click()
  await page.getByText('Orientačný základ dane').waitFor()
  krok('daňový prehľad')

  // 12. nájomník s dlhom za 2 mesiace: spolu, oznámenie platby, prenajímateľ to vidí
  await ist('/najomnik/viac')
  await page.getByLabel('Pozerať portál ako nájomník').selectOption({ label: 'Peter Kováč' })
  await ist('/najomnik')
  await page.getByText('Spolu na zaplatenie: 1 090,00 €').waitFor()
  await page.getByRole('button', { name: 'Už som zaplatil' }).click()
  await dialog().getByRole('button', { name: 'Oznámiť prenajímateľovi' }).click()
  await page.getByText('Platbu ste oznámili').waitFor()
  await ist('/app')
  await page.getByText(/oznámil, že zaplatil/).first().waitFor()
  krok('nájomník oznámil platbu, prenajímateľ má úlohu na Domove')

  // 13. skutočné stiahnutie PDF zmluvy
  await ist('/najomnik/dokumenty')
  await page.getByText(/Podpísané oboma stranami/).waitFor()
  await page.getByRole('link', { name: /Otvoriť zmluvu/ }).click()
  await page.getByText(/dňa \d+\.\s\d+\.\s\d{4}$/).first().waitFor()
  const [stiahnutie] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }), page.getByRole('button', { name: 'Stiahnuť PDF' }).click()])
  const cesta = await stiahnutie.path()
  const { statSync } = await import('node:fs')
  const velkost = statSync(cesta).size
  if (velkost < 20000) throw new Error(`PDF je podozrivo malé: ${velkost} B`)
  krok(`PDF zmluvy stiahnuté (${Math.round(velkost / 1024)} kB, ${stiahnutie.suggestedFilename()})`)

  // 14. vodorovný posun na konci
  const w = await page.evaluate(() => document.documentElement.scrollWidth)
  if (w > 390) throw new Error(`vodorovný posun ${w}px`)
} catch (e) {
  console.log('✗ CHYBA:', e.message.split('\n')[0])
  await page.screenshot({ path: 'scripts/tok-chyba.png', fullPage: true })
  process.exitCode = 1
}
if (chyby.length) { console.log('Chyby v konzole:', chyby); process.exitCode = 1 }
await browser.close()
if (!process.exitCode) console.log('TOK OK')
