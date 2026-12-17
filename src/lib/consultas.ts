import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api'

/**
 * Cache das chamadas à API (TanStack Query), um só para o app.
 * Erros 4xx (sessão, permissão, validação, limite) não são repetidos: só falhas de rede e 5xx.
 */
export const consultas = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (tentativas, erro) => {
        const doCliente = erro instanceof ApiError && erro.status >= 400 && erro.status < 500
        return !doCliente && tentativas < 2
      },
      refetchOnWindowFocus: false,
    },
    mutations: { retry: false },
  },
})
