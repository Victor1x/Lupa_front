import { requisicao } from '../../lib/api'
import type { Conexao, ConnectToken } from './tipos'

export async function listarConexoes(): Promise<Conexao[]> {
  const { data } = await requisicao<{ data: Conexao[] }>('/v1/conexoes')
  return data
}

/** Pede ao back o token do widget. Com `conexao`, é para reconectar uma conexão existente. */
export async function pedirConnectToken(conexao?: number): Promise<ConnectToken> {
  const { data } = await requisicao<{ data: ConnectToken }>('/v1/conexoes/token', {
    method: 'POST',
    body: conexao === undefined ? {} : { conexao },
  })
  return data
}

export async function registrarConexao(itemId: string): Promise<Conexao> {
  const { data } = await requisicao<{ data: Conexao }>('/v1/conexoes', { method: 'POST', body: { item_id: itemId } })
  return data
}

export async function sincronizarConexao(id: number): Promise<void> {
  await requisicao(`/v1/conexoes/${id}/sincronizar`, { method: 'POST' })
}

/** Liga a conexão a outro banco do Lupa; o back move junto os dados dela (12.7). */
export async function trocarBanco(id: number, banco: string): Promise<Conexao> {
  const { data } = await requisicao<{ data: Conexao }>(`/v1/conexoes/${id}`, { method: 'PATCH', body: { banco } })
  return data
}

/** Desconecta na Pluggy; os dados que vieram do banco ficam no Lupa. */
export async function desconectar(id: number): Promise<void> {
  await requisicao(`/v1/conexoes/${id}`, { method: 'DELETE' })
}
