// Prejde všetky obrazovky na zadaných šírkach: chyby v konzole, zlyhané požiadavky,
// vodorovný posun, počet h1 a malé dotykové ciele.
// Použitie: node scripts/kontrola.mjs [baseUrl]   (SIRKY=360,1280)
import { chromium } from 'playwright-core'

const base = process.argv[2] ?? 'http://localhost:5191/najomko/'
const cesty = ['/', '/pravne/podmienky', '/pravne/sukromie', '/pravne/cookies', '/byt/b-zilina', '/prihlaska/b-zilina',
  '/app', '/app/byty', '/app/byty/b-kosice', '/app/inzerat', '/app/zaujemcovia', '/app/prihlasky', '/app/zmluvy', '/app/zmluvy/nova',
  '/app/zmluvy/z-kovac', '/app/dokumenty/d-protokol-kovac', '/app/dokumenty/d-vyuct-benkova', '/app/platby', '/app/vyuctovanie', '/app/naklady',
  '/app/udrzba', '/app/remeselnici', '/app/spravy', '/app/nastavenia', '/app/nastavenia?s=sukromie', '/najomnik/dokumenty/d-protokol-kovac', '/najomnik/dokumenty/d-zmluva-kovac', '/app/spatna-vazba', '/app/viac', '/app/neexistuje',
  '/najomnik', '/najomnik/platby', '/najomnik/porucha', '/najomnik/spravy', '/najomnik/dokumenty', '/najomnik/merace', '/najomnik/viac']
const sirky = (process.env.SIRKY ?? '375,1280').split(',').map(Number)

function zisti() {
  const malo = [...document.querySelectorAll('button, a[href], input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, summary')]
    .filter((e) => {
      if (e.closest('.sr-only') || e.classList.contains('sr-only')) return false
      if (e.tagName === 'A' && e.closest('p')) return false // odkaz v texte – výnimka WCAG 2.5.8
      const r = e.getBoundingClientRect()
      return r.width > 0 && r.height > 0 && (r.height < 40 || r.width < 24) && getComputedStyle(e).visibility !== 'hidden'
    })
    .map((e) => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30))
  return { sirka: document.documentElement.scrollWidth, h1: document.querySelectorAll('h1').length, malo: malo.slice(0, 4) }
}

const browser = await chromium.launch({ channel: 'chrome' })
let problemy = 0
for (const w of sirky) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 } })
  await ctx.addInitScript(() => { localStorage.setItem('najomko-prehliadka', '1'); localStorage.setItem('najomko-info-sukromie', '1') })
  const page = await ctx.newPage()
  const chyby = []
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') chyby.push(`${m.type()}: ${m.text()}`) })
  page.on('pageerror', (e) => chyby.push(`pageerror: ${e.message}`))
  page.on('requestfailed', (r) => chyby.push(`request: ${r.url()}`))
  for (const c of cesty) {
    chyby.length = 0
    let info
    for (let pokus = 0; pokus < 2 && !info; pokus++) {
      try {
        await page.goto(`${base}#${c}`)
        await page.waitForLoadState('networkidle')
        await page.waitForSelector('h1', { timeout: 4000 }).catch(() => {})
        await page.waitForTimeout(150)
        info = await page.evaluate(zisti)
      } catch { /* napr. reload dev servera – skúsiť znova */ }
    }
    if (!info) { problemy++; console.log(`[${w}] ${c}: stránka sa nenačítala`); continue }
    const zle = []
    if (info.sirka > w) zle.push(`vodorovný posun ${info.sirka}px`)
    if (info.h1 !== 1) zle.push(`h1 = ${info.h1}`)
    if (info.malo.length) zle.push(`malé ciele: ${info.malo.join(' | ')}`)
    zle.push(...chyby)
    if (zle.length) { problemy++; console.log(`[${w}] ${c}\n   ${zle.join('\n   ')}`) }
  }
  await ctx.close()
}
await browser.close()
console.log(problemy ? `Problémy: ${problemy}` : 'OK – bez problémov')
process.exit(problemy ? 1 : 0)
