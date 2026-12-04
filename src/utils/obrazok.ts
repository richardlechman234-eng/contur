/** Zmenší fotku v prehliadači, aby sa zmestila do localStorage (max 640 px, JPEG). */
export function zmensiObrazok(subor: File, max = 640, kvalita = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!subor.type.startsWith('image/')) return reject(new Error('Súbor nie je obrázok.'))
    const url = URL.createObjectURL(subor)
    const img = new Image()
    img.onload = () => {
      const pomer = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * pomer)
      c.height = Math.round(img.height * pomer)
      c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', kvalita))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Obrázok sa nepodarilo načítať.'))
    }
    img.src = url
  })
}

export function stiahniSubor(nazov: string, obsah: string, typ = 'text/plain') {
  const blob = new Blob([obsah], { type: `${typ};charset=utf-8` })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = nazov
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/** CSV s bodkočiarkou a BOM, aby ho Excel otvoril so slovenskou diakritikou. */
export function naCsv(riadky: (string | number)[][]): string {
  const bunka = (v: string | number) => {
    const s = typeof v === 'number' ? String(v).replace('.', ',') : v
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return 'FEFF' + riadky.map((r) => r.map(bunka).join(';')).join('\r\n')
}
