import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Drobné nastavenia zobrazenia (nie dáta). */
interface UiStav {
  tema: 'svetla' | 'tmava'
  demoNajomnikId: string
  nastavTemu: (t: 'svetla' | 'tmava') => void
  nastavNajomnika: (id: string) => void
}

export const useUi = create<UiStav>()(
  persist(
    (set) => ({
      tema: 'svetla',
      demoNajomnikId: 'n-kovac',
      nastavTemu: (tema) => set({ tema }),
      nastavNajomnika: (demoNajomnikId) => set({ demoNajomnikId }),
    }),
    { name: 'najomko-ui' },
  ),
)
