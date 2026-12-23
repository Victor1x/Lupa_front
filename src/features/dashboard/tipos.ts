import type { Lancamento as LancamentoCompleto } from '../lancamentos/tipos'

// Formato das respostas da API do painel (valores sempre em CENTAVOS, já calculados no back).

export type Banco = { id: number; slug: string; nome: string; cor: string }

export type TipoConta = 'corrente' | 'poupanca'

export type Saldos = {
  banco: string | null
  total: number
  por_tipo: { tipo: TipoConta; valor: number; percentual: number }[]
  por_banco: { banco: string; saldo: number }[]
}

export type Resumo = {
  mes: string
  banco: string | null
  gastos: number
  gastos_cartao: number
  gastos_fora_cartao: number
  transferencias: number
  qtd_transferencias: number
  guardado: number
  faturas_pagas: number
  receitas: number
  saldo_total: number
}

export type FiltroGrafico = 'gastos' | 'cartao' | 'debito' | 'transferencias' | 'guardado' | 'faturas_pagas' | 'receitas'

export type GastosMensais = {
  filtro: FiltroGrafico
  ate: string
  banco: string | null
  bancos: string[]
  meses: { mes: string; total: number; por_banco: Record<string, number> }[]
}

export type CategoriaDoMes = { slug: string | null; nome: string; cor: string; icone: string; valor: number; quantidade: number }

export type Categorias = { mes: string; banco: string | null; total: number; categorias: CategoriaDoMes[] }

/** Número do cartão com gasto no mês (do maior para o menor, já ordenado pelo back). */
export type NumeroDoCartao = {
  id: number
  final: string
  virtual: boolean
  apelido: string | null
  categoria: { slug: string; nome: string } | null
  valor: number
  percentual_da_fatura: number
}

/** Fatia do gráfico "Gastos por cartão": o cartão inteiro, um número, os outros ou as compras sem número. */
export type FatiaDoCartao = {
  tipo: 'cartao' | 'final' | 'outros' | 'sem_numero'
  final: string | null
  apelido: string | null
  virtual: boolean
  quantidade: number
  valor: number
}

export type CartaoDoMes = {
  id: number
  nome: string
  banco: string
  final_principal: string | null
  limite: number
  dia_fechamento: number
  dia_vencimento: number
  fatura: number
  em_aberto: number
  disponivel: number
  uso_limite: number
  sem_final: number
  sem_final_quantidade: number
  aviso: string | null
  finais: NumeroDoCartao[]
  fatias: FatiaDoCartao[]
}

export type Cartoes = { mes: string; banco: string | null; total_faturas: number; cartoes: CartaoDoMes[] }

export type SituacaoFatura = 'paga' | 'atrasada' | 'fechada' | 'aberta' | 'futura'

export type FaturaEmAberto = {
  competencia: string
  vencimento: string
  situacao: SituacaoFatura
  valor: number
  pago: number
  restante: number
  origem: 'calculada' | 'banco'
}

export type ParcelamentoEmAberto = { descricao: string; valor_parcela: number; parcelas: number; parcelas_restantes: number; restante: number }

export type DividaEmAberto = {
  id: number
  descricao: string
  banco: string
  total: number
  restante: number
  parcela: number
  parcelas_restantes: number
  dia_vencimento: number
  proximo_vencimento: string
  percentual_pago: number
}

export type QuantoDevo = {
  hoje: string
  banco: string | null
  total: number
  total_faturas: number
  total_dividas: number
  pagamentos_sem_fatura: number
  aviso: string | null
  cartoes: { id: number; nome: string; banco: string; em_aberto: number; faturas: FaturaEmAberto[]; parcelamentos: ParcelamentoEmAberto[] }[]
  dividas: DividaEmAberto[]
}

export type Natureza = 'gasto' | 'receita' | 'transferencia_terceiros' | 'entre_contas' | 'aplicacao' | 'pagamento_fatura' | 'resgate'
export type Meio = 'cartao' | 'debito' | 'pix' | 'boleto' | 'outro'

export type Lancamento = {
  id: number
  data: string
  hora: string | null
  descricao: string
  valor: number
  natureza: Natureza
  meio: Meio
  banco: string
  competencia: string
  cartao: { id: number; nome: string } | null
  final: { id: number; final: string; virtual: boolean; apelido: string | null } | null
  categoria: { slug: string; nome: string; cor: string; icone: string } | null
  parcelamento: { id: string; parcela: number; parcelas: number } | null
  origem: 'manual' | 'pluggy'
}

/** Situação de uma parcela no histórico (nota 24): calculada pelo back. */
export type SituacaoParcela = 'lancada' | 'futura' | 'prevista' | 'sem_dado'

export type ParcelaDoHistorico = {
  numero: number
  data: string
  mes_fatura: string
  valor: number
  situacao: SituacaoParcela
  /** id do lançamento, ou null quando a parcela foi calculada */
  lancamento: number | null
}

export type CompraParcelada = {
  id: string
  descricao: string
  categoria: string | null
  banco: string
  cartao: { id: number; nome: string }
  final: { final: string; apelido: string | null } | null
  data_compra: string
  valor_parcela: number
  valor_total: number
  total_parcelas: number
  pagas: number
  restantes: number
  valor_restante: number
  quitado: boolean
  proxima_data: string | null
  proxima_prevista: boolean
  ultima_data: string
  parcelas_previstas: number
  parcela_no_mes: { numero: number; valor: number; situacao: SituacaoParcela } | null
  historico: ParcelaDoHistorico[]
}

/** `GET /v1/painel/parcelamentos` */
export type Parcelamentos = {
  banco: string | null
  mes: string | null
  totais: { mes: string; proximo_mes: string; parcelas_do_mes: number; parcelas_do_proximo: number; falta_pagar: number }
  compras: CompraParcelada[]
}

/** Gráfico de um mês dia a dia (20/25, ampliação): todos os dias do mês e as datas de fora que caíram nele. */
export type GastosDiarios = {
  filtro: FiltroGrafico
  mes: string
  banco: string | null
  total: number
  bancos: string[]
  dias: { dia: string; total: number; por_banco: Record<string, number> }[]
}

/** O que entrou ou saiu num dia do gráfico (com o mesmo filtro e competência). */
export type GastosDoDia = {
  filtro: FiltroGrafico
  dia: string
  mes: string
  banco: string | null
  total: number
  subtotais: { grupo: string; valor: number }[]
  lancamentos: LancamentoCompleto[]
}

/** Uma fatura do cartão com os detalhes (janela da fatura). */
export type FaturaDoCartao = {
  cartao: { id: number; nome: string; banco: string; final_principal: string | null }
  competencia: string
  situacao: SituacaoFatura
  inicio: string
  fim: string
  fechamento: string
  vencimento: string
  resumo: { gastos: number; total_banco: number | null; pagamentos: { data: string; valor: number }[]; pago: number; falta_pagar: number }
  por_numero: { id: number | null; final: string | null; apelido: string | null; virtual: boolean; valor: number }[]
  final: number | null
  lancamentos: LancamentoCompleto[]
  competencias: string[]
}
