// Regras T1–T2 da nota 18: as mesmas do back, para avisar antes de enviar. A palavra final é do back.
import type { TipoConta } from './tipos'

/** Limite do saldo no back: R$ 10.000.000,00 para mais ou para menos (em centavos). */
export const LIMITE_SALDO = 1_000_000_000

export type FormConta = { banco: string; tipo: TipoConta | ''; saldo: number | null }

export type Erros = Partial<Record<keyof FormConta, string>>

export const formVazio = (): FormConta => ({ banco: '', tipo: '', saldo: null })

/** `tiposOcupados`: os tipos que o banco escolhido já tem (T1). */
export function validarConta(form: FormConta, criando: boolean, tiposOcupados: TipoConta[]): Erros {
  const erros: Erros = {}

  if (criando) {
    if (!form.banco) erros.banco = 'Escolha o banco.'
    if (!form.tipo) erros.tipo = 'Escolha o tipo da conta.'
    else if (tiposOcupados.includes(form.tipo)) {
      erros.tipo = form.tipo === 'poupanca' ? 'Você já tem uma poupança neste banco.' : 'Você já tem uma conta corrente neste banco.'
    }
  }

  if (form.saldo === null) erros.saldo = 'Informe o saldo (pode ser 0 ou negativo).'
  else if (Math.abs(form.saldo) > LIMITE_SALDO) erros.saldo = 'O saldo pode ir até R$ 10.000.000,00 para mais ou para menos.'

  return erros
}
