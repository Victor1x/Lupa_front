// Regras C1–C4 da nota 17: as mesmas do back, para avisar antes de enviar. A palavra final é do back.
import type { DadosFinal } from './tipos'

/** Até quantos números um cartão tem (o back recusa mais). */
export const MAXIMO_NUMEROS = 20

export type FormCartao = {
  nome: string
  banco: string
  limite: number | null
  fechamento: string
  vencimento: string
  finais: DadosFinal[]
}

export type Erros = Partial<Record<string, string>>

export const IGUAL_AO_FECHAMENTO = 'O dia de vencimento não pode ser igual ao dia de fechamento.'

export const formVazio = (): FormCartao => ({ nome: '', banco: '', limite: null, fechamento: '', vencimento: '', finais: [] })

const diaValido = (texto: string): boolean => /^\d{1,2}$/.test(texto) && Number(texto) >= 1 && Number(texto) <= 31

export function validarCartao(form: FormCartao, criando: boolean): Erros {
  const erros: Erros = {}

  // C1: nome
  const nome = form.nome.trim()
  if (nome.length < 1) erros.nome = 'Informe o nome do cartão.'
  else if (nome.length > 60) erros.nome = 'O nome pode ter no máximo 60 caracteres.'

  // C3: banco só ao criar
  if (criando && !form.banco) erros.banco = 'Escolha o banco do cartão.'

  // C2: limite e dias
  if (form.limite === null || form.limite < 0) erros.limite = 'Informe o limite (pode ser 0).'
  if (!diaValido(form.fechamento)) erros.dia_fechamento = 'Dia de 1 a 31.'
  if (!diaValido(form.vencimento)) erros.dia_vencimento = 'Dia de 1 a 31.'
  else if (Number(form.fechamento) === Number(form.vencimento)) erros.dia_vencimento = IGUAL_AO_FECHAMENTO

  // C4: números (na criação vão juntos)
  if (form.finais.length > MAXIMO_NUMEROS) erros.finais = `Um cartão pode ter até ${MAXIMO_NUMEROS} números.`

  return erros
}

/** C4: um número novo, conferido contra os que o cartão já tem. */
export function validarFinal(final: DadosFinal, existentes: string[]): string | null {
  if (!/^\d{4}$/.test(final.final)) return 'O número do cartão precisa ter 4 dígitos.'
  if (existentes.includes(final.final)) return 'Este cartão já tem este número.'
  if (existentes.length >= MAXIMO_NUMEROS) return `Um cartão pode ter até ${MAXIMO_NUMEROS} números.`
  if ((final.apelido ?? '').length > 40) return 'O apelido pode ter no máximo 40 caracteres.'
  return null
}
