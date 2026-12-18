// Formato das respostas e dos pedidos de contas (valores em CENTAVOS).
import type { TipoConta } from '../dashboard/tipos'

export type { TipoConta }

export type Conta = {
  id: number
  banco: string
  tipo: TipoConta
  tipo_nome: string
  saldo: number
  /** ISO 8601 no fuso do negócio */
  atualizado_em: string | null
  origem: 'manual' | 'pluggy'
  conexao_id: number | null
}

export type DadosConta = { banco?: string; tipo?: TipoConta; saldo?: number }
