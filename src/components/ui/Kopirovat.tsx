import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Tlacidlo } from './Button'

export async function skopiruj(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.value = text
    t.style.position = 'fixed'
    t.style.opacity = '0'
    document.body.appendChild(t)
    t.select()
    const ok = document.execCommand('copy')
    t.remove()
    return ok
  }
}

export function TlacidloKopirovat({ text, children, varianta = 'secondary', plnaSirka, velkost }: { text: string; children: React.ReactNode; varianta?: 'primary' | 'secondary' | 'ghost'; plnaSirka?: boolean; velkost?: 'sm' | 'md' }) {
  const [stav, setStav] = useState<'nic' | 'ok' | 'chyba'>('nic')
  return (
    <Tlacidlo
      varianta={varianta}
      velkost={velkost}
      plnaSirka={plnaSirka}
      ikona={stav === 'ok' ? <Check size={18} /> : <Copy size={18} />}
      onClick={async () => {
        setStav((await skopiruj(text)) ? 'ok' : 'chyba')
        setTimeout(() => setStav('nic'), 2200)
      }}
      aria-live="polite"
    >
      {stav === 'ok' ? 'Skopírované' : stav === 'chyba' ? 'Nepodarilo sa skopírovať' : children}
    </Tlacidlo>
  )
}
