import { requisicao } from '../../lib/api'
import type { Paginado } from '../../lib/paginacao'
import type { Banco, Cartoes, Categorias, FaturaDoCartao, FiltroGrafico, GastosDiarios, GastosDoDia, GastosMensais, Lancamento, Parcelamentos, QuantoDevo, Resumo, Saldos } from './tipos'

/** Filtros do painel: banco (slug) e mês (AAAA-MM). Vazio = sem filtro. */
export type FiltrosPainel = { banco?: string; mes?: string }

const query = (params: Record<string, string | number | undefined>): string => {
  const busca = new URLSearchParams()
  for (const [chave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== '') busca.set(chave, String(valor))
  }
  const texto = busca.toString()
  return texto ? `?${texto}` : ''
}

const dados = async <T,>(caminho: string): Promise<T> => (await requisicao<{ data: T }>(caminho)).data

export const listarBancos = () => dados<Banco[]>('/v1/bancos')

export const buscarSaldos = ({ banco }: FiltrosPainel) => dados<Saldos>(`/v1/painel/saldos${query({ banco })}`)

export const buscarResumo = ({ banco, mes }: FiltrosPainel) => dados<Resumo>(`/v1/painel/resumo${query({ banco, mes })}`)

export const buscarGastosMensais = ({ banco, mes }: FiltrosPainel, filtro: FiltroGrafico) =>
  dados<GastosMensais>(`/v1/painel/gastos-mensais${query({ banco, mes, filtro })}`)

export const buscarGastosDiarios = ({ banco, mes }: FiltrosPainel, filtro: FiltroGrafico) =>
  dados<GastosDiarios>(`/v1/painel/gastos-diarios${query({ banco, mes, filtro })}`)

export const buscarGastosDoDia = ({ banco, mes }: FiltrosPainel, filtro: FiltroGrafico, dia: string) =>
  dados<GastosDoDia>(`/v1/painel/gastos-do-dia${query({ banco, mes, filtro, dia })}`)

export const buscarFatura = (cartao: number, competencia: string, final: number | null) =>
  dados<FaturaDoCartao>(`/v1/cartoes/${cartao}/fatura${query({ competencia, final: final ?? undefined })}`)

export const buscarCategorias = ({ banco, mes }: FiltrosPainel) => dados<Categorias>(`/v1/painel/categorias${query({ banco, mes })}`)

export const buscarCartoes = ({ banco, mes }: FiltrosPainel) => dados<Cartoes>(`/v1/painel/cartoes${query({ banco, mes })}`)

/** Apelido e/ou categoria de um número do cartão; devolve quantos gastos mudaram de categoria. */
export const personalizarNumero = async (cartao: number, numero: number, corpo: { apelido?: string | null; categoria?: string | null }) =>
  (await requisicao<{ meta: { recategorizados: number } }>(`/v1/cartoes/${cartao}/finais/${numero}`, { method: 'PATCH', body: corpo })).meta.recategorizados

/** "Quanto devo" é sempre de hoje: não depende do mês. */
export const buscarQuantoDevo = ({ banco }: FiltrosPainel) => dados<QuantoDevo>(`/v1/painel/quanto-devo${query({ banco })}`)

/** Compras parceladas: sem `mes`, as em andamento; com `mes`, as que têm parcela na fatura daquele mês. */
export const buscarParcelamentos = ({ banco, mes }: FiltrosPainel) => dados<Parcelamentos>(`/v1/painel/parcelamentos${query({ banco, mes })}`)

export const ultimosLancamentos = ({ banco, mes }: FiltrosPainel, quantos: number) =>
  requisicao<Paginado<Lancamento>>(`/v1/lancamentos${query({ banco, mes, per_page: quantos })}`)
