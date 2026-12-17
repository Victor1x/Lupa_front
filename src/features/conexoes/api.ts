import { requisicao } from '../../lib/api'
import type { Conexao, ConnectToken } from './tipos'

export async function listarConexoes(token: string): Promise<Conexao[]> {
  const { data } = await requisicao<{ data: Conexao[] }>('/v1/conexoes', { token })
  return data
}

/** Pede ao back o token do widget. Com `conexao`, é para reconectar uma conexão existente. */
export async function pedirConnectToken(token: string, conexao?: number): Promise<ConnectToken> {
  const { data } = await requisicao<{ data: ConnectToken }>('/v1/conexoes/token', {
    method: 'POST',
    body: conexao === undefined ? {} : { conexao },
    token,
  })
  return data
}

export async function registrarConexao(token: string, itemId: string): Promise<Conexao> {
  const { data } = await requisicao<{ data: Conexao }>('/v1/conexoes', { method: 'POST', body: { item_id: itemId }, token })
  return data
}

export async function sincronizarConexao(token: string, id: number): Promise<void> {
  await requisicao(`/v1/conexoes/${id}/sincronizar`, { method: 'POST', token })
}

/** Desconecta na Pluggy; os dados que vieram do banco ficam no Lupa. */
export async function desconectar(token: string, id: number): Promise<void> {
  await requisicao(`/v1/conexoes/${id}`, { method: 'DELETE', token })
}
