// Formato das respostas e dos pedidos de cartões (valores em CENTAVOS).

export type Final = { id: number; final: string; virtual: boolean; apelido: string | null }

export type Cartao = {
  id: number
  nome: string
  banco: string
  limite: number
  dia_fechamento: number
  dia_vencimento: number
  origem: 'manual' | 'pluggy'
  conexao_id: number | null
  /** O dia veio do banco (Pluggy)? Então não muda pela tela. */
  dias_do_banco: { fechamento: boolean | null; vencimento: boolean | null }
  finais: Final[]
}

export type DadosFinal = { final: string; virtual: boolean; apelido: string | null }

export type DadosCartao = {
  nome?: string
  banco?: string
  limite?: number
  dia_fechamento?: number
  dia_vencimento?: number
  finais?: DadosFinal[]
}
