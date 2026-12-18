/** Status da conexão, como o back manda (12.1). Os rótulos vêm em `status_nome`. */
export type StatusConexao = 'UPDATING' | 'UPDATED' | 'LOGIN_ERROR' | 'OUTDATED' | 'WAITING_USER_INPUT'

export type Conexao = {
  id: number
  pluggy_item_id: string
  /** Slug do banco no Lupa (null se o conector não bate com nenhum) */
  banco: string | null
  conector_nome: string
  status: StatusConexao
  status_nome: string
  erro: string | null
  sincronizado_em: string | null
  proxima_sincronizacao_em: string | null
  /** O banco se atualiza sozinho (Meu Pluggy): "sincronizar" só busca o que já chegou (12.7) */
  atualiza_sozinha: boolean
}

/** Token do widget da Pluggy: usado na hora e descartado (vale 30 min). */
export type ConnectToken = {
  token: string
  expira_em: string
}
