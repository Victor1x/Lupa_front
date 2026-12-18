import { requisicao } from '../../lib/api'
import type { Conta, DadosConta } from './tipos'

const dados = async <T,>(caminho: string, opcoes?: Parameters<typeof requisicao>[1]): Promise<T> =>
  (await requisicao<{ data: T }>(caminho, opcoes)).data

/** Lista inteira, por banco e depois tipo; sem contas = lista vazia. */
export const listarContas = () => dados<Conta[]>('/v1/contas')

export const criarConta = (corpo: DadosConta) => dados<Conta>('/v1/contas', { method: 'POST', body: corpo })

/** Só o saldo muda: banco e tipo não. */
export const atualizarSaldo = (id: number, saldo: number) => dados<Conta>(`/v1/contas/${id}`, { method: 'PATCH', body: { saldo } })

export const apagarConta = (id: number) => requisicao<void>(`/v1/contas/${id}`, { method: 'DELETE' })
