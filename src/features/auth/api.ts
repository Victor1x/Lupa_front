import { requisicao } from '../../lib/api'
import type { NovoUsuario, RespostaToken, Sessao, Usuario } from './tipos'

export async function entrar(username: string, password: string): Promise<Sessao> {
  const { data } = await requisicao<RespostaToken>('/v1/auth/login', {
    method: 'POST',
    body: { username, password, device_name: 'lupa-front' },
    publica: true,
  })

  return { token: data.token, expiraEm: data.expira_em, usuario: data.usuario }
}

/** Apaga o token atual no back (`204`). */
export async function sairNaApi(): Promise<void> {
  await requisicao<void>('/v1/auth/logout', { method: 'POST' })
}

export async function cadastrarUsuario(novo: NovoUsuario): Promise<Usuario> {
  const { data } = await requisicao<{ data: Usuario }>('/v1/auth/cadastro', { method: 'POST', body: novo })
  return data
}
