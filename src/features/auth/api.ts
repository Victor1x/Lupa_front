import { requisicao } from '../../lib/api'
import type { NovoUsuario, RespostaToken, Sessao, Usuario } from './tipos'

export async function entrar(username: string, password: string): Promise<Sessao> {
  const { data } = await requisicao<RespostaToken>('/v1/auth/login', {
    method: 'POST',
    body: { username, password, device_name: 'lupa-front' },
  })

  return { token: data.token, expiraEm: data.expira_em, usuario: data.usuario }
}

export async function cadastrarUsuario(token: string, novo: NovoUsuario): Promise<Usuario> {
  const { data } = await requisicao<{ data: Usuario }>('/v1/auth/cadastro', { method: 'POST', body: novo, token })
  return data
}
