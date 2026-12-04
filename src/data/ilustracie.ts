/**
 * Ukážkové „fotky“ miestností do preberacieho protokolu – jednoduché kresby (SVG),
 * aby demo neobsahovalo cudzie fotky. V ostrej verzii nahrá prenajímateľ skutočné fotky.
 */
const ram = (obsah: string, nazov: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="#F5F4F1"/><rect y="170" width="320" height="70" fill="#E9E5DD"/><g fill="none" stroke="#1B1F22" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${obsah}</g><rect x="10" y="10" rx="8" width="${nazov.length * 9 + 20}" height="28" fill="#FFFFFF"/><text x="20" y="29" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#1B1F22">${nazov}</text></svg>`,
  )}`

export const ILUSTRACIE_MIESTNOSTI = {
  kuchyna: ram('<rect x="40" y="110" width="240" height="70"/><line x1="120" y1="110" x2="120" y2="180"/><line x1="200" y1="110" x2="200" y2="180"/><rect x="40" y="50" width="240" height="40"/><circle cx="160" cy="125" r="8"/><circle cx="185" cy="125" r="8"/><path d="M230 110v-14h28v14"/>', 'Kuchyňa'),
  kupelna: ram('<path d="M40 150h150v20a20 20 0 0 1-20 20H60a20 20 0 0 1-20-20z"/><path d="M60 150v-60a14 14 0 0 1 28 0"/><rect x="220" y="110" width="60" height="16" rx="6"/><line x1="250" y1="126" x2="250" y2="185"/><rect x="225" y="55" width="50" height="40" rx="4"/><path d="M250 110v-10"/>', 'Kúpeľňa'),
  izba: ram('<rect x="190" y="50" width="90" height="80"/><line x1="235" y1="50" x2="235" y2="130"/><line x1="190" y1="90" x2="280" y2="90"/><rect x="40" y="125" width="130" height="45" rx="6"/><rect x="40" y="105" width="40" height="22" rx="6"/><line x1="45" y1="170" x2="45" y2="185"/><line x1="165" y1="170" x2="165" y2="185"/>', 'Izba'),
  predsien: ram('<rect x="60" y="45" width="80" height="135"/><circle cx="128" cy="115" r="4"/><rect x="190" y="70" width="80" height="12" rx="4"/><path d="M205 82v20M230 82v26M255 82v18"/><rect x="185" y="150" width="90" height="25" rx="4"/>', 'Predsieň'),
}
