import { create } from 'zustand'

interface Toast {
  id: number
  text: string
  vratit: boolean
  typ: 'info' | 'chyba'
}

export const useToast = create<{ toast: Toast | null; zavri: () => void }>((set) => ({
  toast: null,
  zavri: () => set({ toast: null }),
}))

let pocitadlo = 0
export function ukazToast(text: string, vratit = false, typ: Toast['typ'] = 'info') {
  pocitadlo += 1
  useToast.setState({ toast: { id: pocitadlo, text, vratit, typ } })
}
