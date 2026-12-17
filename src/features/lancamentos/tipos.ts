// Formato das respostas e dos pedidos de lançamentos (valores sempre em CENTAVOS).
import type { Meio, Natureza } from '../dashboard/tipos'

export type { Meio, Natureza }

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
  fatura_paga: { cartao_id: number; competencia: string } | null
  origem: 'manual' | 'pluggy'
  conexao_id: number | null
}

export type Parcelamento = {
  id: string
  descricao: string
  valor_total: number
  parcelas: number
  data_compra: string
  hora: string | null
  banco: string
  cartao: { id: number; nome: string } | null
  final: { id: number; final: string; virtual: boolean; apelido: string | null } | null
  categoria: { slug: string; nome: string; cor: string; icone: string } | null
  itens: { id: number; parcela: number; valor: number; data: string; competencia: string }[]
}

export type CartaoDaLista = {
  id: number
  nome: string
  banco: string
  origem: 'manual' | 'pluggy'
  finais: { id: number; final: string; virtual: boolean; apelido: string | null }[]
}

export type Categoria = { slug: string; nome: string; cor: string; icone: string }

/** Filtros da lista (todos opcionais; vazio = sem filtro). */
export type FiltrosLancamentos = {
  mes?: string
  banco?: string
  natureza?: string
  cartao?: string
  categoria?: string
  busca?: string
  page?: number
}

/** Corpo do POST/PATCH: só o que a pessoa escolheu; o back resolve o resto. */
export type DadosLancamento = {
  data?: string
  hora?: string | null
  descricao?: string
  valor?: number
  natureza?: Natureza
  meio?: Meio
  banco?: string
  cartao?: number | null
  final?: number | null
  categoria?: string | null
  parcelas?: number
  fatura_paga?: { cartao: number; competencia: string } | null
}
