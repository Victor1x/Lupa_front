import { requisicao } from '../../lib/api'
import type { Paginado } from '../../lib/paginacao'
import type { CartaoDaLista, Categoria, DadosLancamento, FiltrosLancamentos, Lancamento, Parcelamento } from './tipos'

/** Itens por página (decisão 7 da nota 16). */
export const POR_PAGINA = 20

const query = (params: Record<string, string | number | undefined>): string => {
  const busca = new URLSearchParams()
  for (const [chave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== '') busca.set(chave, String(valor))
  }
  const texto = busca.toString()
  return texto ? `?${texto}` : ''
}

const dados = async <T,>(caminho: string): Promise<T> => (await requisicao<{ data: T }>(caminho)).data

export const listarLancamentos = (filtros: FiltrosLancamentos) =>
  requisicao<Paginado<Lancamento>>(`/v1/lancamentos${query({ ...filtros, per_page: POR_PAGINA })}`)

/** Com `parcelas`, o back cria a compra parcelada inteira. */
export const criarLancamento = (corpo: DadosLancamento) =>
  requisicao<{ data: Lancamento | Lancamento[] }>('/v1/lancamentos', { method: 'POST', body: corpo })

export const atualizarLancamento = (id: number, corpo: DadosLancamento) =>
  requisicao<{ data: Lancamento }>(`/v1/lancamentos/${id}`, { method: 'PATCH', body: corpo })

export const apagarLancamento = (id: number) => requisicao<void>(`/v1/lancamentos/${id}`, { method: 'DELETE' })

export const buscarParcelamento = (uuid: string) => dados<Parcelamento>(`/v1/parcelamentos/${uuid}`)

export const atualizarParcelamento = (uuid: string, corpo: DadosLancamento) =>
  requisicao<{ data: Parcelamento }>(`/v1/parcelamentos/${uuid}`, { method: 'PATCH', body: corpo })

export const apagarParcelamento = (uuid: string) => requisicao<void>(`/v1/parcelamentos/${uuid}`, { method: 'DELETE' })

export const listarCartoes = () => dados<CartaoDaLista[]>('/v1/cartoes')

export const listarCategorias = () => dados<Categoria[]>('/v1/categorias')
