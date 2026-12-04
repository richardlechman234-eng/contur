import { Link, type LinkProps } from 'react-router-dom'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Varianta = 'primary' | 'secondary' | 'ghost' | 'danger' | 'ok'
type Velkost = 'md' | 'sm' | 'lg'

const ZAKLAD =
  'inline-flex items-center justify-center gap-2 rounded-[12px] font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap'
const VARIANTY: Record<Varianta, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-surface-2',
  ghost: 'text-ink hover:bg-surface-2',
  danger: 'bg-surface text-err-ink border border-line-strong hover:bg-err-soft',
  ok: 'bg-ok-ink text-white hover:opacity-90',
}
const VELKOSTI: Record<Velkost, string> = {
  sm: 'min-h-11 px-3 text-sm',
  md: 'min-h-11 px-4 text-[15px]',
  lg: 'min-h-13 px-5 text-base',
}

export function triedyTlacidla(v: Varianta = 'primary', s: Velkost = 'md', extra = '') {
  return `${ZAKLAD} ${VARIANTY[v]} ${VELKOSTI[s]} ${extra}`
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  varianta?: Varianta
  velkost?: Velkost
  ikona?: ReactNode
  plnaSirka?: boolean
}

export function Tlacidlo({ varianta, velkost, ikona, plnaSirka, className = '', children, type = 'button', ...rest }: Props) {
  return (
    <button type={type} className={triedyTlacidla(varianta, velkost, `${plnaSirka ? 'w-full' : ''} ${className}`)} {...rest}>
      {ikona}
      {children}
    </button>
  )
}

interface LinkProps2 extends LinkProps {
  varianta?: Varianta
  velkost?: Velkost
  ikona?: ReactNode
  plnaSirka?: boolean
}
export function TlacidloOdkaz({ varianta, velkost, ikona, plnaSirka, className = '', children, ...rest }: LinkProps2) {
  return (
    <Link className={triedyTlacidla(varianta, velkost, `${plnaSirka ? 'w-full' : ''} ${className}`)} {...rest}>
      {ikona}
      {children}
    </Link>
  )
}
