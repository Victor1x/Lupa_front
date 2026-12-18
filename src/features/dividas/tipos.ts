// Formato das respostas e dos pedidos de dívidas (valores em CENTAVOS).

export type Situacao = 'abertas' | 'quitadas' | 'todas'

export type Divida = {
  id: number
  descricao: string
  banco: string
  total: number
  restante: number
  parcela: number
  parcelas_restantes: number
  dia_vencimento: number
  /** Data (AAAA-MM-DD) calculada no back */
  proximo_vencimento: string
  percentual_pago: number
  quitada: boolean
  origem: 'manual' | 'pluggy'
  conexao_id: number | null
}

export type DadosDivida = Partial<Omit<Divida, 'id' | 'proximo_vencimento' | 'percentual_pago' | 'quitada' | 'origem' | 'conexao_id'>>

export type FiltrosDividas = { banco?: string; situacao?: Situacao; page?: number }
