// Regras L1–L7 da nota 16: as mesmas do back, para avisar antes de enviar. A palavra final é do back.
import { hojeISO, isoDe } from '../../lib/datas'
import type { Meio, Natureza } from './tipos'

/** O que o formulário guarda enquanto a pessoa digita. */
export type FormLancamento = {
  data: string
  hora: string
  descricao: string
  /** Valor digitado, sempre positivo (centavos) */
  valor: number | null
  /** Gasto devolvido: o front manda o valor negativo (decisão 2) */
  estorno: boolean
  natureza: Natureza
  meio: Meio
  banco: string
  cartao: number | null
  final: number | null
  categoria: string
  /** '' = à vista */
  parcelas: string
  faturaCartao: number | null
  faturaCompetencia: string
}

export type Erros = Partial<Record<string, string>>

/** O que o formulário está editando. */
export type Modo = 'novo' | 'lancamento' | 'parcelamento'

const umAnoAFrente = (): string => {
  const d = new Date(`${hojeISO()}T12:00:00`)
  d.setFullYear(d.getFullYear() + 1)
  return isoDe(d)
}

export function validar(form: FormLancamento, modo: Modo): Erros {
  const erros: Erros = {}

  // L1: data e hora
  if (!form.data) erros.data = 'Informe a data.'
  else if (form.data < '2000-01-01') erros.data = 'A data deve ser a partir de 01/01/2000.'
  else if (form.data > umAnoAFrente()) erros.data = 'A data pode ser no máximo 1 ano à frente.'
  if (form.hora && !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.hora)) erros.hora = 'Hora no formato HH:MM.'

  // L2: descrição e valor
  const descricao = form.descricao.trim()
  if (descricao.length < 1) erros.descricao = 'Informe a descrição.'
  else if (descricao.length > 150) erros.descricao = 'A descrição pode ter no máximo 150 caracteres.'
  if (form.valor === null || form.valor === 0) erros.valor = 'O valor não pode ser zero.'
  if (form.estorno && form.natureza !== 'gasto') erros.valor = 'Valor negativo só em gasto (estorno).'

  const noCartao = modo === 'parcelamento' || form.meio === 'cartao'

  // L3 e L4: banco, cartão e número
  if (noCartao && form.cartao === null) erros.cartao = 'Compra no cartão precisa do cartão (ou do número do cartão).'
  if (!noCartao && !form.banco) erros.banco = 'Informe o banco (ou o cartão, que já diz o banco).'

  // L5: categoria
  if (form.categoria && form.natureza !== 'gasto' && modo !== 'parcelamento') erros.categoria = 'Só gasto tem categoria.'

  // L6: parcelas (ao criar, e ao editar a compra inteira)
  if (form.parcelas !== '') {
    const parcelas = Number(form.parcelas)
    if (!Number.isInteger(parcelas) || parcelas < 2 || parcelas > 48) erros.parcelas = 'De 2 a 48 parcelas.'
    else if (!noCartao || form.natureza !== 'gasto' || form.estorno) {
      erros.parcelas = 'Só compra (gasto) no cartão, com valor positivo, pode ser parcelada.'
    } else if (form.valor !== null && form.valor < parcelas) {
      erros.valor = 'O valor total precisa dar pelo menos 1 centavo por parcela.'
    }
  }

  // L7: pagamento de fatura
  if (form.natureza === 'pagamento_fatura' && modo === 'novo' && (form.faturaCartao === null || !form.faturaCompetencia)) {
    erros.fatura_paga = 'Pagamento de fatura precisa dizer qual fatura paga (cartão e mês).'
  }

  return erros
}

/** Formulário em branco para um lançamento novo. */
export const formVazio = (): FormLancamento => ({
  data: hojeISO(),
  hora: '',
  descricao: '',
  valor: null,
  estorno: false,
  natureza: 'gasto',
  meio: 'pix',
  banco: '',
  cartao: null,
  final: null,
  categoria: '',
  parcelas: '',
  faturaCartao: null,
  faturaCompetencia: '',
})
