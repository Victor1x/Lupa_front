import { createContext, useContext } from 'react'
import type { Sessao } from './tipos'

export type Auth = {
  sessao: Sessao | null
  /** Motivo da última saída automática (ex.: token vencido), mostrado no login */
  aviso: string | null
  entrar: (username: string, password: string) => Promise<void>
  sair: (aviso?: string) => void
}

export const AuthContexto = createContext<Auth | null>(null)

export function useAuth(): Auth {
  const ctx = useContext(AuthContexto)
  if (!ctx) throw new Error('useAuth fora do AuthProvider')
  return ctx
}
