import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { definirAoNaoAutorizado, definirToken } from '../../lib/api'
import { entrar as entrarNaApi, sairNaApi } from './api'
import { AuthContexto } from './contexto'
import type { Sessao } from './tipos'

const CHAVE = 'lupa.sessao'
const EXPIROU = 'Sua sessão expirou. Entre de novo.'

/** Sessão salva no navegador, descartada se o token já venceu. */
const lerSessao = (): Sessao | null => {
  try {
    const sessao = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Sessao | null
    return sessao && new Date(sessao.expiraEm).getTime() > Date.now() ? sessao : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // O token vai para o `requisicao()` já ao abrir, antes de qualquer tela pedir dados.
  const [sessao, setSessao] = useState<Sessao | null>(() => {
    const salva = lerSessao()
    definirToken(salva?.token ?? null)
    return salva
  })
  const [aviso, setAviso] = useState<string | null>(null)
  const cache = useQueryClient()

  const sair = useCallback((motivo?: string) => {
    localStorage.removeItem(CHAVE)
    definirToken(null)
    // Os dados em cache são da conta que saiu: não podem aparecer para a próxima.
    cache.clear()
    setSessao(null)
    setAviso(motivo ?? null)
  }, [cache])

  // P5 (nota 22): o token deixa de valer no back; sem rede ou já vencido, sai do navegador mesmo assim.
  const sairDaConta = useCallback(async () => {
    try {
      await sairNaApi()
    } catch {
      // decisão 2: a sessão do navegador é limpa de qualquer jeito
    }
    sair()
  }, [sair])

  const entrar = useCallback(async (username: string, password: string) => {
    const nova = await entrarNaApi(username, password)
    localStorage.setItem(CHAVE, JSON.stringify(nova))
    definirToken(nova.token)
    setAviso(null)
    setSessao(nova)
  }, [])

  // Qualquer 401 numa chamada autenticada derruba a sessão.
  useEffect(() => {
    definirAoNaoAutorizado(() => sair(EXPIROU))
    return () => definirAoNaoAutorizado(null)
  }, [sair])

  // O token do back vale 5 horas: sai sozinho quando ele vencer.
  useEffect(() => {
    if (!sessao) return
    const falta = new Date(sessao.expiraEm).getTime() - Date.now()
    const timer = setTimeout(() => sair(EXPIROU), Math.max(0, falta))
    return () => clearTimeout(timer)
  }, [sessao, sair])

  return <AuthContexto.Provider value={{ sessao, aviso, entrar, sair, sairDaConta }}>{children}</AuthContexto.Provider>
}
