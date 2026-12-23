import type { Lancamento, Parcelamento } from './tipos'
import { formVazio, type FormLancamento as Form } from './validacao'

/** Lançamento → valores do formulário de edição (tela de lançamentos e janelas do painel). */
export const formDoLancamento = (l: Lancamento): Form => ({
  data: l.data,
  hora: l.hora ?? '',
  descricao: l.descricao,
  valor: Math.abs(l.valor),
  estorno: l.natureza === 'gasto' && l.valor < 0,
  natureza: l.natureza,
  meio: l.meio,
  banco: l.banco,
  cartao: l.cartao?.id ?? null,
  final: l.final?.id ?? null,
  categoria: l.categoria?.slug ?? '',
  parcelas: '',
  faturaCartao: l.fatura_paga?.cartao_id ?? null,
  faturaCompetencia: l.fatura_paga?.competencia ?? '',
})

/** Compra parcelada → valores do formulário (a compra inteira). */
export const formDoParcelamento = (p: Parcelamento): Form => ({
  ...formVazio(),
  data: p.data_compra,
  hora: p.hora ?? '',
  descricao: p.descricao,
  valor: p.valor_total,
  natureza: 'gasto',
  meio: 'cartao',
  banco: p.banco,
  cartao: p.cartao?.id ?? null,
  final: p.final?.id ?? null,
  categoria: p.categoria?.slug ?? '',
  parcelas: String(p.parcelas),
})
