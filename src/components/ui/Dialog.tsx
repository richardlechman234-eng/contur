import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  otvoreny: boolean
  zatvor: () => void
  nadpis: string
  children: ReactNode
  paticka?: ReactNode
  siroky?: boolean
}

/** Dialóg: na mobile výsuvný panel zdola, na počítači v strede. Esc a klik mimo ho zatvoria. */
export function Dialog({ otvoreny, zatvor, nadpis, children, paticka, siroky }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (otvoreny && !d.open) d.showModal()
    if (!otvoreny && d.open) d.close()
  }, [otvoreny])

  return (
    <dialog
      ref={ref}
      onClose={zatvor}
      onClick={(e) => {
        if (e.target === ref.current) zatvor()
      }}
      aria-labelledby="dialog-nadpis"
      className={`m-0 mt-auto w-full max-w-none rounded-t-[20px] border border-line bg-surface p-0 text-ink backdrop:bg-black/45 sm:m-auto sm:rounded-card ${siroky ? 'sm:max-w-3xl' : 'sm:max-w-lg'} max-h-[92dvh]`}
    >
      {otvoreny && (
        <div className="flex max-h-[92dvh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 netlacit">
            <h2 id="dialog-nadpis" className="text-lg font-bold">{nadpis}</h2>
            <button type="button" onClick={zatvor} className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-surface-2" aria-label="Zavrieť">
              <X size={22} />
            </button>
          </div>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
          {paticka && (
            <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end netlacit">
              {paticka}
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}
