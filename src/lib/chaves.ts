import type { QueryClient } from '@tanstack/react-query'

/**
 * Chaves do cache (TanStack Query), num lugar só.
 * O primeiro item é o grupo: invalidar `['painel']` recarrega todos os cards do painel.
 */
export const chaves = {
  bancos: ['bancos'] as const,
  categorias: ['categorias'] as const,
  painel: (rota: string, filtros: object = {}) => ['painel', rota, filtros] as const,
  lancamentos: (filtros: object = {}) => ['lancamentos', filtros] as const,
  parcelamento: (id: string) => ['lancamentos', 'parcelamento', id] as const,
  contas: (filtros: object = {}) => ['contas', filtros] as const,
  cartoes: ['cartoes'] as const,
  dividas: (filtros: object = {}) => ['dividas', filtros] as const,
  investimentos: (filtros: object = {}) => ['investimentos', filtros] as const,
  conexoes: ['conexoes'] as const,
  usuarios: (filtros: object = {}) => ['usuarios', filtros] as const,
}

/** O que mudou → grupos que precisam ser relidos. */
const DEPENDE: Record<string, string[]> = {
  lancamento: ['lancamentos', 'painel', 'cartoes'],
  conta: ['contas', 'painel'],
  cartao: ['cartoes', 'lancamentos', 'painel'],
  divida: ['dividas', 'painel'],
  conexao: ['conexoes'],
  usuario: ['usuarios'],
}

export type Mudanca = keyof typeof DEPENDE

/** Depois de criar, editar ou apagar: relê só o que depende daquilo. */
export const aposMudar = (cache: QueryClient, mudanca: Mudanca): Promise<void[]> =>
  Promise.all(DEPENDE[mudanca].map((grupo) => cache.invalidateQueries({ queryKey: [grupo] })))

/** A importação da Pluggy terminou: tudo pode ter mudado. */
export const aposImportar = (cache: QueryClient): Promise<void> => cache.invalidateQueries()
