// Formato que a API devolve (UserResource e TokenResource do back).

export type Papel = 'admin' | 'usuario'

export type Usuario = {
  id: number
  name: string
  username: string
  papel: Papel
  criado_em: string | null
}

export type Sessao = {
  token: string
  expiraEm: string
  usuario: Usuario
}

export type RespostaToken = {
  data: { token: string; tipo: 'Bearer'; expira_em: string; usuario: Usuario }
}

export type NovoUsuario = {
  name: string
  username: string
  password: string
  password_confirmation: string
  papel: Papel
}
