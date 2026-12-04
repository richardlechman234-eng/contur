import { Camera } from 'lucide-react'
import { Vrstevnice } from './Vrstevnice'

/** Fotka bytu. V deme sú namiesto fotiek popisné dlaždice (žiadne cudzie obrázky). */
export function FotkaZastupna({ popis, className = '' }: { popis: string; className?: string }) {
  if (popis.startsWith('data:'))
    return <img src={popis} alt="Fotka" className={`aspect-[4/3] w-full rounded-card border border-line object-cover ${className}`} />
  return (
    <div className={`relative grid aspect-[4/3] place-items-center overflow-hidden rounded-card border border-line bg-surface-2 ${className}`}>
      <Vrstevnice className="absolute inset-0 h-full w-full scale-150" />
      <span className="relative flex flex-col items-center gap-1 text-center text-[15px] font-semibold text-muted">
        <Camera size={20} aria-hidden />
        {popis}
      </span>
    </div>
  )
}
