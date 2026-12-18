import { requisicao } from '../../lib/api'
import type { Paginado } from '../../lib/paginacao'
import type { DadosDivida, Divida, FiltrosDividas } from './tipos'

/** Itens por página (o padrão do back também é 20). */
export const POR_PAGINA = 20

const dados = async <T,>(caminho: string, opcoes?: Parameters<typeof requisicao>[1]): Promise<T> =>
  (await requisicao<{ data: T }>(caminho, opcoes)).data

const query = (filtros: FiltrosDividas): string => {
  const params = new URLSearchParams({ per_page: String(POR_PAGINA) })
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== '') params.set(chave, String(valor))
  }
  return `?${params}`
}

export const listarDividas = (filtros: FiltrosDividas) => requisicao<Paginado<Divida>>(`/v1/dividas${query(filtros)}`)

export const criarDivida = (corpo: DadosDivida) => dados<Divida>('/v1/dividas', { method: 'POST', body: corpo })

export const atualizarDivida = (id: number, corpo: DadosDivida) => dados<Divida>(`/v1/dividas/${id}`, { method: 'PATCH', body: corpo })

export const apagarDivida = (id: number) => requisicao<void>(`/v1/dividas/${id}`, { method: 'DELETE' })
