// Formato provisório dos dados do painel. Valores sempre em CENTAVOS.
// Vai virar o contrato da API quando o back tiver essas entidades.

export type Banco = { id: string; nome: string; cor: string }

export type TipoConta = 'corrente' | 'poupanca'
export type Conta = { banco: string; tipo: TipoConta; saldo: number }

export type Cartao = {
  id: number
  banco: string
  nome: string
  final: string
  limite: number
  /** Dia em que a fatura fecha: compra nesse dia ou depois vai para a próxima */
  fechamento: number
  vencimento: number
}

export type TipoLancamento = 'gasto' | 'receita' | 'transferencia'
export type Meio = 'cartao' | 'conta' | 'pix'

export type Lancamento = {
  id: number
  data: string // AAAA-MM-DD
  hora: string | null
  tipo: TipoLancamento
  meio: Meio
  banco: string
  cartaoId: number | null
  /** Mês em que a fatura FECHA (só gasto no cartão): é o mês em que o gasto conta */
  mesFatura: string | null
  categoria: string
  descricao: string
  /** Positivo; negativo = estorno/cashback no cartão */
  valor: number
  /** Transferência entre contas próprias, aplicação ou pagamento de fatura */
  propria: boolean
}

export type Divida = {
  id: number
  banco: string
  descricao: string
  total: number
  restante: number
  parcela: number
  parcelasRestantes: number
}

export type DadosPainel = {
  bancos: Banco[]
  contas: Conta[]
  cartoes: Cartao[]
  lancamentos: Lancamento[]
  dividas: Divida[]
}
