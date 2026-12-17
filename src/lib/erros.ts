import { ApiError } from './api'

/** Códigos de 404 que, no painel, querem dizer "não há dados para este filtro" (não é erro). */
const SEM_DADOS = new Set([
  'BANCOS_NAO_ENCONTRADOS',
  'CONTAS_NAO_ENCONTRADAS',
  'LANCAMENTOS_NAO_ENCONTRADOS',
  'CATEGORIAS_NAO_ENCONTRADAS',
  'CARTOES_NAO_ENCONTRADOS',
  'NADA_EM_ABERTO',
])

/** Texto para mostrar num aviso, de qualquer erro. */
export const mensagemDe = (erro: unknown): string =>
  erro instanceof ApiError ? erro.message : 'Algo deu errado. Tente de novo.'

/** O 404 "sem dados" do painel. */
export const semDados = (erro: unknown): boolean =>
  erro instanceof ApiError && erro.status === 404 && erro.code !== null && SEM_DADOS.has(erro.code)

/** Erros do 422 como `{ campo: "primeira mensagem" }`, para mostrar embaixo de cada campo. */
export const errosDoServidor = (erro: unknown): Record<string, string> => {
  if (!(erro instanceof ApiError) || erro.status !== 422) return {}
  return Object.fromEntries(Object.entries(erro.erros).map(([campo, mensagens]) => [campo, mensagens[0] ?? '']))
}

/** Envolve uma rota do painel: o 404 "sem dados" vira `null` (o card mostra o estado vazio). */
export const consultaDoPainel =
  <T,>(fn: () => Promise<T>) =>
  async (): Promise<T | null> => {
    try {
      return await fn()
    } catch (erro) {
      if (semDados(erro)) return null
      throw erro
    }
  }
