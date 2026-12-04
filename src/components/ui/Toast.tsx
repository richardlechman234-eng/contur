import { useEffect } from 'react'
import { useToast } from '../../store/toast'
import { useDb } from '../../store/databaza'

/** Krátke potvrdenie akcie s možnosťou Vrátiť späť. */
export function ToastOblast() {
  const { toast, zavri } = useToast()
  const vratSpat = useDb((s) => s.vratSpat)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(zavri, toast.vratit ? 8000 : 4500)
    return () => clearTimeout(t)
  }, [toast, zavri])

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 lg:bottom-6 netlacit">
      {toast && (
        <div
          role={toast.typ === 'chyba' ? 'alert' : 'status'}
          className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-card px-4 py-3 shadow-lg ${toast.typ === 'chyba' ? 'bg-err text-white' : 'bg-ink text-surface'}`}
        >
          <p className="flex-1 text-[15px]">{toast.text}</p>
          {toast.vratit && (
            <button
              type="button"
              className="min-h-11 rounded-lg px-3 font-semibold underline underline-offset-4"
              onClick={() => {
                vratSpat()
              }}
            >
              Vrátiť späť
            </button>
          )}
        </div>
      )}
    </div>
  )
}
