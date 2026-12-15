// Cliente HTTP da API do Lupa (Laravel, /v1). Sempre JSON e token Bearer.

const BASE = import.meta.env.VITE_API_URL

export type ErrosValidacao = Record<string, string[]>

export class ApiError extends Error {
  readonly status: number
  readonly code: string | null
  readonly erros: ErrosValidacao

  constructor(status: number, mensagem: string, code: string | null = null, erros: ErrosValidacao = {}) {
    super(mensagem)
    this.status = status
    this.code = code
    this.erros = erros
  }

  /** Primeira mensagem de validação de um campo */
  erroDe(campo: string): string | undefined {
    return this.erros[campo]?.[0]
  }
}

const MENSAGENS: Record<number, string> = {
  401: 'Sua sessão expirou. Entre de novo.',
  403: 'Você não tem permissão para isso.',
  404: 'Não encontrado.',
  429: 'Muitas tentativas. Espere um minuto e tente de novo.',
}

/** Chamado em todo 401 de rota autenticada (o AuthProvider registra para sair da conta). */
let aoNaoAutorizado: (() => void) | null = null
export const definirAoNaoAutorizado = (fn: (() => void) | null) => {
  aoNaoAutorizado = fn
}

type Opcoes = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  token?: string | null
}

export async function requisicao<T>(caminho: string, { method = 'GET', body, token }: Opcoes = {}): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Não foi possível falar com o servidor. Ele está no ar?')
  }

  const json = await resposta.json().catch(() => ({}))

  if (!resposta.ok) {
    if (resposta.status === 401 && token) aoNaoAutorizado?.()

    const mensagem = resposta.status === 422 || json.code ? json.message : MENSAGENS[resposta.status]

    throw new ApiError(
      resposta.status,
      mensagem ?? 'Algo deu errado no servidor. Tente de novo.',
      json.code ?? null,
      json.errors ?? {},
    )
  }

  return json as T
}
