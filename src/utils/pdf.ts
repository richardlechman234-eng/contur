/**
 * Skutočný PDF súbor z HTML dokumentu (html2canvas-pro + jsPDF, načítajú sa až pri kliknutí).
 * Text sa vykreslí ako obrázok, preto diakritika vyzerá presne ako na obrazovke.
 * Dokument sa vždy zostaví v šírke 760 px, aby PDF z mobilu nebolo úzke.
 */
export async function stiahniPdf(element: HTMLElement, nazovSuboru: string) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')])
  const SIRKA_PX = 760
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#ffffff',
    width: SIRKA_PX,
    windowWidth: SIRKA_PX + 40,
    ignoreElements: (e) => e.classList?.contains('netlacit'),
    onclone: (_doc, el) => {
      el.style.width = `${SIRKA_PX}px`
      el.style.maxWidth = 'none'
      el.style.border = '0'
      el.style.borderRadius = '0'
      el.style.padding = '40px'
    },
  })
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const okraj = 10
  const sirkaMm = 210 - 2 * okraj
  const vyskaStranyMm = 297 - 2 * okraj
  const pxNaStranu = Math.floor((canvas.width * vyskaStranyMm) / sirkaMm)
  for (let y = 0, i = 0; y < canvas.height; y += pxNaStranu, i++) {
    const cast = document.createElement('canvas')
    cast.width = canvas.width
    cast.height = Math.min(pxNaStranu, canvas.height - y)
    const ctx = cast.getContext('2d')
    if (!ctx) throw new Error('Prehliadač nevie vytvoriť PDF.')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, cast.width, cast.height)
    ctx.drawImage(canvas, 0, -y)
    if (i > 0) pdf.addPage()
    pdf.addImage(cast.toDataURL('image/jpeg', 0.9), 'JPEG', okraj, okraj, sirkaMm, (cast.height * sirkaMm) / canvas.width)
  }
  pdf.save(nazovSuboru.endsWith('.pdf') ? nazovSuboru : `${nazovSuboru}.pdf`)
}

export function nazovSuboru(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}
