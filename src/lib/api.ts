// Cliente HTTP da API do Lupa (Laravel, /v1). Sempre JSON e token Bearer da sessão.

const BASE = import.meta.env.VITE_API_URL

export type ErrosValidacao = Record<string, string[]>

export class ApiError extends Error {
  readonly status: number
  readonly code: string | null
  readonly erros: ErrosValidacao
  /** Segundos para tentar de novo (429, do header Retry-After) */
  readonly tentarEm: number | null

  constructor(status: number, mensagem: string, code: string | null = null, erros: ErrosValidacao = {}, tentarEm: number | null = null) {
    super(mensagem)
    this.status = status
    this.code = code
    this.erros = erros
    this.tentarEm = tentarEm
  }

  /** Primeira mensagem de validação de um campo */
  erroDe(campo: string): string | undefined {
    return this.erros[campo]?.[0]
  }
}

/** Mensagem quando o back não manda uma própria (com `code` ou no 422 ele sempre manda, em português). */
const MENSAGENS: Record<number, string> = {
  401: 'Sua sessão expirou. Entre de novo.',
  403: 'Você não tem permissão para isso.',
  404: 'Não encontrado.',
  409: 'Não foi possível concluir: há um conflito com outros dados.',
  503: 'O serviço está indisponível agora. Tente de novo em instantes.',
}

const SEM_SERVIDOR = 'Não foi possível falar com o servidor. Ele está no ar?'
const ERRO_SERVIDOR = 'Algo deu errado no servidor. Tente de novo.'

/** Token da sessão atual: o AuthProvider mantém atualizado (ao abrir, entrar e sair). */
let tokenAtual: string | null = null
export const definirToken = (token: string | null) => {
  tokenAtual = token
}

/** Chamado em todo 401 de rota autenticada (o AuthProvider registra para sair da conta). */
let aoNaoAutorizado: (() => void) | null = null
export const definirAoNaoAutorizado = (fn: (() => void) | null) => {
  aoNaoAutorizado = fn
}

type Opcoes = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Rota pública (login): não manda o token */
  publica?: boolean
}

const mensagemDo429 = (segundos: number | null) =>
  segundos ? `Muitas requisições. Tente de novo em ${segundos} segundos.` : 'Muitas requisições. Tente de novo em instantes.'

export async function requisicao<T>(caminho: string, { method = 'GET', body, publica = false }: Opcoes = {}): Promise<T> {
  const token = publica ? null : tokenAtual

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
    throw new ApiError(0, SEM_SERVIDOR)
  }

  // 204 (apagar, sair): sem corpo.
  if (resposta.status === 204) return undefined as T

  const json = await resposta.json().catch(() => ({}))

  if (!resposta.ok) {
    if (resposta.status === 401 && token) aoNaoAutorizado?.()

    if (resposta.status === 429) {
      const segundos = Number(resposta.headers.get('Retry-After')) || null
      throw new ApiError(429, mensagemDo429(segundos), null, {}, segundos)
    }

    const doBack = typeof json.message === 'string' && (resposta.status === 422 || json.code) ? json.message : null
    const mensagem = doBack ?? MENSAGENS[resposta.status] ?? ERRO_SERVIDOR

    throw new ApiError(resposta.status, mensagem, json.code ?? null, json.errors ?? {})
  }

  return json as T
}
