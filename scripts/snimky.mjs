// Snímky obrazoviek na kontrolu vzhľadu: node scripts/snimky.mjs [baseUrl]
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
const base = process.argv[2] ?? 'http://localhost:5191/najomko/'
const ciel = process.env.CIEL ?? 'qa/snimky'
mkdirSync(ciel, { recursive: true })
const zoznam = (process.env.CESTY ?? '/,/app,/najomnik,/app/prihlasky').split(',')
const sirky = (process.env.SIRKY ?? '375,1280').split(',').map(Number)
const browser = await chromium.launch({ channel: 'chrome' })
for (const w of sirky) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } })
  if (!process.env.PREHLIADKA) await page.addInitScript(() => { localStorage.setItem('najomko-prehliadka', '1'); localStorage.setItem('najomko-info-sukromie', '1') })
  if (process.env.TMAVY) await page.addInitScript(() => localStorage.setItem('najomko-ui', JSON.stringify({ state: { tema: 'tmava', demoNajomnikId: 'n-kovac' }, version: 0 })))
  for (const c of zoznam) {
    await page.goto(`${base}#${c}`)
    await page.waitForSelector('h1')
    await page.waitForTimeout(300)
    const meno = `${c.replace(/[^a-z0-9]+/gi, '_') || 'uvod'}-${w}${process.env.TMAVY ? '-tmavy' : ''}.png`
    await page.screenshot({ path: `${ciel}/${meno}`, fullPage: true })
  }
  await page.close()
}
await browser.close()
console.log('hotovo')
