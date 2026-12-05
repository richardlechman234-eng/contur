// Vygeneruje PNG ikony z public/favicon.svg: node scripts/ikony.mjs
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'

const svg = readFileSync('public/favicon.svg', 'utf8')
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
for (const [subor, px] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  await page.setViewportSize({ width: px, height: px })
  // apple-touch-icon bez zaoblenia (iOS si rohy zaobľuje sám)
  const obsah = subor.startsWith('apple') ? svg.replace('rx="96"', 'rx="0"') : svg
  await page.setContent(`<html><body style="margin:0;background:transparent">${obsah.replace('<svg ', `<svg width="${px}" height="${px}" `)}</body></html>`)
  await page.screenshot({ path: `public/${subor}`, omitBackground: true })
  console.log('ok', subor)
}
await browser.close()
