// Regras D1–D4 da nota 19: as mesmas do back, para avisar antes de enviar. A palavra final é do back
// (descrição repetida, por exemplo, só o back sabe).

export type FormDivida = {
  banco: string
  descricao: string
  total: number | null
  restante: number | null
  parcela: number | null
  parcelas_restantes: string
  dia_vencimento: string
}

export type Erros = Partial<Record<keyof FormDivida, string>>

export const formVazio = (): FormDivida => ({
  banco: '',
  descricao: '',
  total: null,
  restante: null,
  parcela: null,
  parcelas_restantes: '',
  dia_vencimento: '',
})

const inteiro = (texto: string): number | null => (/^\d+$/.test(texto.trim()) ? Number(texto.trim()) : null)

/** `soDescricao`: dívida da Pluggy, onde só a descrição muda (D5). */
export function validarDivida(form: FormDivida, soDescricao: boolean): Erros {
  const erros: Erros = {}
  const descricao = form.descricao.trim()
  if (!descricao) erros.descricao = 'Informe a descrição.'
  else if (descricao.length > 80) erros.descricao = 'A descrição pode ter no máximo 80 caracteres.'
  if (soDescricao) return erros

  if (!form.banco) erros.banco = 'Escolha o banco.'
  if (form.total === null || form.total < 1) erros.total = 'O total precisa ser de pelo menos R$ 0,01.'
  if (form.parcela === null || form.parcela < 1) erros.parcela = 'A parcela precisa ser de pelo menos R$ 0,01.'
  if (form.restante === null || form.restante < 0) erros.restante = 'Informe o restante (pode ser 0).'
  else if (form.total !== null && form.restante > form.total) erros.restante = 'O restante não pode ser maior que o total.'

  const parcelas = inteiro(form.parcelas_restantes)
  if (parcelas === null || parcelas > 600) erros.parcelas_restantes = 'As parcelas restantes vão de 0 a 600.'
  else if (form.restante !== null && form.restante >= 0 && form.restante > 0 !== parcelas > 0) {
    erros.parcelas_restantes = 'O restante e as parcelas restantes não batem: com restante, precisa de parcelas; sem restante, nenhuma parcela.'
  }

  const dia = inteiro(form.dia_vencimento)
  if (dia === null || dia < 1 || dia > 31) erros.dia_vencimento = 'O dia de vencimento vai de 1 a 31.'

  return erros
}

/** Converte o formulário já validado no corpo do pedido. */
export const corpoDe = (form: FormDivida) => ({
  banco: form.banco,
  descricao: form.descricao.trim(),
  total: form.total ?? 0,
  restante: form.restante ?? 0,
  parcela: form.parcela ?? 0,
  parcelas_restantes: Number(form.parcelas_restantes),
  dia_vencimento: Number(form.dia_vencimento),
})
