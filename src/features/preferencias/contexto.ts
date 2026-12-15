import { createContext, useContext } from 'react'

export type Preferencias = {
  escuro: boolean
  alternarTema: () => void
  ocultarValores: boolean
  alternarOcultar: () => void
}

export const PreferenciasContexto = createContext<Preferencias | null>(null)

export function usePreferencias(): Preferencias {
  const ctx = useContext(PreferenciasContexto)
  if (!ctx) throw new Error('usePreferencias fora do PreferenciasProvider')
  return ctx
}
