// Regras do painel como funções puras (fáceis de testar e de levar para o back depois).

import { mesDe } from '../../lib/datas'
import { somar } from '../../lib/dinheiro'
import type { Cartao, Lancamento, TipoConta } from './tipos'

/** Gasto no cartão conta no mês em que a fatura fecha; o resto, no mês da data */
export const mesDoLancamento = (l: Lancamento): string => l.mesFatura ?? mesDe(l.data)

/** Receita ou estorno: dinheiro que entrou */
export const entra = (l: Lancamento): boolean => l.tipo === 'receita' || l.valor < 0

export const ROTULO_TIPO_CONTA: Record<TipoConta, string> = { corrente: 'Conta corrente', poupanca: 'Poupança/caixinha' }
export const ROTULO_TIPO = { gasto: 'Gasto', receita: 'Receita', transferencia: 'Transferência' } as const
export const ROTULO_MEIO = { cartao: 'Cartão', conta: 'Débito', pix: 'Pix' } as const

export type FiltroGrafico = 'gastos' | 'cartao' | 'debito' | 'transferencias' | 'guardado' | 'receitas'

export const FILTROS_GRAFICO: Record<FiltroGrafico, { rotulo: string; explica: string; entrada?: boolean; inclui: (l: Lancamento) => boolean }> = {
  gastos: {
    rotulo: 'Gastos',
    explica: 'Tudo o que foi gasto: compras no cartão (pelo mês da fatura), no débito e Pix para lojas.',
    inclui: (l) => l.tipo === 'gasto',
  },
  cartao: {
    rotulo: 'Cartão',
    explica: 'Só compras no cartão de crédito, no mês em que a fatura fecha. Estornos abatem.',
    inclui: (l) => l.tipo === 'gasto' && l.meio === 'cartao',
  },
  debito: {
    rotulo: 'Débito',
    explica: 'Compras pela conta: débito, boleto e Pix para lojas.',
    inclui: (l) => l.tipo === 'gasto' && l.meio !== 'cartao',
  },
  transferencias: {
    rotulo: 'Transferências',
    explica: 'Dinheiro enviado para outras pessoas.',
    inclui: (l) => l.tipo === 'transferencia' && !l.propria,
  },
  guardado: {
    rotulo: 'Guardado',
    explica: 'Dinheiro que não saiu de verdade: entre suas contas, aplicações e pagamento de fatura.',
    inclui: (l) => l.tipo === 'transferencia' && l.propria,
  },
  receitas: {
    rotulo: 'Receitas',
    explica: 'Tudo o que entrou: salário, Pix recebido e rendimentos.',
    entrada: true,
    inclui: (l) => l.tipo === 'receita',
  },
}

export type ResumoMes = {
  gastos: number
  gastosCartao: number
  transferencias: number
  qtdTransferencias: number
  guardado: number
  receitas: number
}

export function resumirMes(lancamentos: Lancamento[], mes: string): ResumoMes {
  const doMes = lancamentos.filter((l) => mesDoLancamento(l) === mes)
  const gastos = doMes.filter(FILTROS_GRAFICO.gastos.inclui)
  const transf = doMes.filter(FILTROS_GRAFICO.transferencias.inclui)

  return {
    gastos: somar(gastos, (l) => l.valor),
    gastosCartao: somar(gastos.filter((l) => l.meio === 'cartao'), (l) => l.valor),
    transferencias: somar(transf, (l) => l.valor),
    qtdTransferencias: transf.length,
    guardado: somar(doMes.filter(FILTROS_GRAFICO.guardado.inclui), (l) => l.valor),
    receitas: somar(doMes.filter(FILTROS_GRAFICO.receitas.inclui), (l) => l.valor),
  }
}

/** Valor da fatura de um cartão no mês (gastos − estornos) */
export const faturaDoCartao = (lancamentos: Lancamento[], cartao: Cartao, mes: string): number =>
  somar(lancamentos.filter((l) => l.cartaoId === cartao.id && l.mesFatura === mes), (l) => l.valor)

/** Série do gráfico: uma linha por mês, uma coluna por banco */
export function serieMensal(lancamentos: Lancamento[], meses: string[], bancos: string[], filtro: FiltroGrafico) {
  const inclui = FILTROS_GRAFICO[filtro].inclui
  return meses.map((mes) => {
    const linha: Record<string, string | number> = { mes }
    for (const banco of bancos) {
      linha[banco] = somar(
        lancamentos.filter((l) => l.banco === banco && inclui(l) && mesDoLancamento(l) === mes),
        (l) => l.valor,
      )
    }
    return linha
  })
}

export function gastosPorCategoria(lancamentos: Lancamento[], mes: string) {
  const porCategoria = new Map<string, number>()
  for (const l of lancamentos) {
    if (l.tipo === 'gasto' && mesDoLancamento(l) === mes) {
      porCategoria.set(l.categoria, (porCategoria.get(l.categoria) ?? 0) + l.valor)
    }
  }
  return [...porCategoria].map(([nome, valor]) => ({ nome, valor })).sort((a, b) => b.valor - a.valor)
}
