// Rótulos e textos do painel (só apresentação: nenhuma conta aqui).
import type { FiltroGrafico, Meio, Natureza, SituacaoFatura, TipoConta } from './tipos'

export const ROTULO_TIPO_CONTA: Record<TipoConta, string> = { corrente: 'Conta corrente', poupanca: 'Poupança/caixinha' }

export const ROTULO_NATUREZA: Record<Natureza, string> = {
  gasto: 'Gasto',
  receita: 'Receita',
  transferencia_terceiros: 'Transferência',
  entre_contas: 'Entre minhas contas',
  aplicacao: 'Aplicação',
  pagamento_fatura: 'Pagamento de fatura',
  resgate: 'Resgate',
}

export const ROTULO_MEIO: Record<Meio, string> = { cartao: 'Cartão', debito: 'Débito', pix: 'Pix', boleto: 'Boleto', outro: 'Outro' }

export const ROTULO_SITUACAO: Record<SituacaoFatura, string> = {
  paga: 'Paga',
  atrasada: 'Atrasada',
  fechada: 'Fechada',
  aberta: 'Aberta',
  futura: 'Futura',
}

/** Botões do gráfico mensal: o back faz a soma de cada filtro; aqui só o nome e a explicação. */
export const FILTROS_GRAFICO: Record<FiltroGrafico, { rotulo: string; explica: string; entrada?: boolean }> = {
  gastos: { rotulo: 'Gastos', explica: 'Tudo o que foi gasto: compras no cartão (pelo mês da fatura), no débito e Pix para lojas.' },
  cartao: { rotulo: 'Cartão', explica: 'Só compras no cartão de crédito, no mês da fatura. Estornos abatem.' },
  debito: { rotulo: 'Débito', explica: 'Gastos fora do cartão: débito, Pix, boleto e outros.' },
  transferencias: { rotulo: 'Transferências', explica: 'Dinheiro enviado para outras pessoas.' },
  guardado: { rotulo: 'Guardado', explica: 'Dinheiro que não saiu de verdade: entre suas contas e aplicações.' },
  faturas_pagas: { rotulo: 'Faturas pagas', explica: 'Pagamentos de fatura de cartão (o gasto já contou na compra).' },
  receitas: { rotulo: 'Receitas', explica: 'Tudo o que entrou: salário, Pix recebido e rendimentos.', entrada: true },
}

export const ehFiltroGrafico = (valor: string | null): valor is FiltroGrafico => valor !== null && valor in FILTROS_GRAFICO

/** Dinheiro que entrou (mostra "+"): receita, resgate ou estorno de gasto. */
export const ehEntrada = (natureza: Natureza, valor: number): boolean =>
  natureza === 'receita' || natureza === 'resgate' || (natureza === 'gasto' && valor < 0)

/** 42.3 → "42,3%" */
export const percentual = (valor: number): string => `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
