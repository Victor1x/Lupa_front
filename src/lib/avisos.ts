import { createContext, useContext } from 'react'

export type Aviso = { id: number; texto: string; tipo: 'erro' | 'ok' }

export type Avisos = {
  /** Aviso de erro: um texto pronto, ou qualquer erro (usa a mensagem do back quando houver) */
  erro: (erro: unknown) => void
  /** Aviso de sucesso */
  ok: (texto: string) => void
}

export const AvisosContexto = createContext<Avisos | null>(null)

export function useAvisos(): Avisos {
  const ctx = useContext(AvisosContexto)
  if (!ctx) throw new Error('useAvisos fora do AvisosProvider')
  return ctx
}
