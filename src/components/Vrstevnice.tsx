/** Dekor z vrstevníc (kontúr mapy). Len ozdoba – čítačky obrazovky ho ignorujú. */
export function Vrstevnice({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 300" fill="none" aria-hidden="true" className={className} stroke="var(--contour)" strokeWidth="1.4">
      <path d="M402 150c0 38-52 66-112 66-63 0-104-26-104-62 0-40 47-70 108-70 60 0 108 28 108 66Z" />
      <path d="M452 152c0 62-82 104-166 104-92 0-152-44-152-100 0-62 72-106 160-106 88 0 158 42 158 102Z" />
      <path d="M504 150c0 86-110 140-222 140C160 290 82 230 82 154 82 70 178 12 290 12c116 0 214 54 214 138Z" />
      <path d="M560 148c0 110-140 174-280 174C130 322 26 246 26 150 26 46 144-30 286-30c148 0 274 66 274 178Z" />
      <path d="M346 148c0 18-26 32-56 32-31 0-50-12-50-30 0-19 22-34 52-34 29 0 54 14 54 32Z" />
    </svg>
  )
}
