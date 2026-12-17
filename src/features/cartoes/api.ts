import { requisicao } from '../../lib/api'
import type { Cartao, DadosCartao, DadosFinal } from './tipos'

const dados = async <T,>(caminho: string, opcoes?: Parameters<typeof requisicao>[1]): Promise<T> =>
  (await requisicao<{ data: T }>(caminho, opcoes)).data

export const listarCartoes = () => dados<Cartao[]>('/v1/cartoes')

/** Com `finais[]`, o cartão já nasce com os números. */
export const criarCartao = (corpo: DadosCartao) => dados<Cartao>('/v1/cartoes', { method: 'POST', body: corpo })

export const atualizarCartao = (id: number, corpo: DadosCartao) => dados<Cartao>(`/v1/cartoes/${id}`, { method: 'PATCH', body: corpo })

export const apagarCartao = (id: number) => requisicao<void>(`/v1/cartoes/${id}`, { method: 'DELETE' })

/** Os números respondem com o cartão inteiro, já com a lista nova. */
export const criarFinal = (cartao: number, corpo: DadosFinal) => dados<Cartao>(`/v1/cartoes/${cartao}/finais`, { method: 'POST', body: corpo })

/** Só `virtual` e `apelido` mudam: os 4 dígitos não. */
export const atualizarFinal = (cartao: number, final: number, corpo: Partial<Omit<DadosFinal, 'final'>>) =>
  dados<Cartao>(`/v1/cartoes/${cartao}/finais/${final}`, { method: 'PATCH', body: corpo })

export const apagarFinal = (cartao: number, final: number) => requisicao<void>(`/v1/cartoes/${cartao}/finais/${final}`, { method: 'DELETE' })
