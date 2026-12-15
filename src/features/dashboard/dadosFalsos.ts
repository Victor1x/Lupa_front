// DADOS FALSOS para desenhar o painel antes de o back ter as entidades.
// Gerados de forma determinística (mesma semente = mesmos dados a cada F5).

import { hojeISO, isoDe, mesDe, somarMeses, ultimosMeses } from '../../lib/datas'
import type { Cartao, DadosPainel, Lancamento, Meio, TipoLancamento } from './tipos'

const BANCOS = [
  { id: 'nubank', nome: 'Nubank', cor: '#820ad1' },
  { id: 'c6', nome: 'C6 Bank', cor: '#3a3a3a' },
  { id: 'mercadopago', nome: 'Mercado Pago', cor: '#00a6e0' },
]

const CARTOES: Cartao[] = [
  { id: 1, banco: 'nubank', nome: 'Nubank Ultravioleta', final: '4821', limite: 1_500_000, fechamento: 28, vencimento: 6 },
  { id: 2, banco: 'c6', nome: 'C6 Carbon', final: '7310', limite: 1_200_000, fechamento: 15, vencimento: 20 },
  { id: 3, banco: 'mercadopago', nome: 'Mercado Pago', final: '0954', limite: 500_000, fechamento: 3, vencimento: 10 },
]

const COMPRAS: [string, string, number, number][] = [
  // descrição, categoria, mínimo e máximo em reais
  ['iFood', 'Alimentação', 35, 120],
  ['Restaurante Sabor da Casa', 'Alimentação', 60, 220],
  ['Padaria Pão Quente', 'Alimentação', 12, 45],
  ['Supermercado Bom Preço', 'Mercado', 120, 680],
  ['Atacadão', 'Mercado', 200, 900],
  ['Uber', 'Transporte', 14, 60],
  ['Posto Shell', 'Transporte', 150, 320],
  ['Netflix', 'Assinaturas', 55, 55],
  ['Spotify', 'Assinaturas', 22, 22],
  ['Amazon', 'Compras', 40, 450],
  ['Mercado Livre', 'Compras', 30, 380],
  ['Farmácia Pague Menos', 'Saúde', 25, 190],
  ['Cinema Cinemark', 'Lazer', 40, 110],
  ['Curso Online', 'Educação', 90, 300],
]

/** PRNG simples e determinístico (mulberry32) */
function aleatorio(semente: number) {
  let a = semente
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Compra no dia do fechamento ou depois cai na fatura que fecha no mês seguinte */
export const mesDaFatura = (cartao: Cartao, data: string): string =>
  Number(data.slice(8, 10)) >= cartao.fechamento ? somarMeses(mesDe(data), 1) : mesDe(data)

export function gerarDadosFalsos(): DadosPainel {
  const rnd = aleatorio(20261214)
  const entre = (min: number, max: number) => Math.round((min + rnd() * (max - min)) * 100) // centavos
  const escolher = <T,>(lista: T[]): T => lista[Math.floor(rnd() * lista.length)]

  const hoje = hojeISO()
  const meses = ultimosMeses(mesDe(hoje), 12)
  const lancamentos: Lancamento[] = []
  let id = 1

  const novo = (
    data: string,
    tipo: TipoLancamento,
    meio: Meio,
    banco: string,
    categoria: string,
    descricao: string,
    valor: number,
    extra: Partial<Lancamento> = {},
  ) => {
    if (data > hoje) return
    const hora = `${String(8 + Math.floor(rnd() * 14)).padStart(2, '0')}:${String(Math.floor(rnd() * 60)).padStart(2, '0')}`
    lancamentos.push({
      id: id++, data, hora, tipo, meio, banco, cartaoId: null, mesFatura: null,
      categoria, descricao, valor, propria: false, ...extra,
    })
  }

  for (const mes of meses) {
    const [ano, m] = mes.split('-').map(Number)
    const dias = new Date(ano, m, 0).getDate()
    const dia = (d: number) => isoDe(new Date(ano, m - 1, Math.min(d, dias)))

    // Receitas
    novo(dia(5), 'receita', 'conta', 'nubank', 'Salário', 'Salário — Empresa Exemplo Ltda', 850_000)
    if (rnd() > 0.6) novo(dia(18), 'receita', 'pix', 'c6', 'Receita', 'Pix recebido — freela', entre(400, 1500))
    novo(dia(28), 'receita', 'conta', 'nubank', 'Receita', 'Rendimento da conta', entre(20, 60))

    // Gastos no cartão
    for (let i = 0; i < 26; i++) {
      const [descricao, categoria, min, max] = escolher(COMPRAS)
      const cartao = escolher(CARTOES)
      const data = dia(1 + Math.floor(rnd() * dias))
      novo(data, 'gasto', 'cartao', cartao.banco, categoria, descricao, entre(min, max), {
        cartaoId: cartao.id,
        mesFatura: mesDaFatura(cartao, data),
      })
    }

    // Estorno ocasional (abate da fatura)
    if (rnd() > 0.7) {
      const cartao = escolher(CARTOES)
      const data = dia(20)
      novo(data, 'gasto', 'cartao', cartao.banco, 'Compras', 'Estorno — Amazon', -entre(40, 150), {
        cartaoId: cartao.id,
        mesFatura: mesDaFatura(cartao, data),
      })
    }

    // Débito e Pix em loja
    novo(dia(10), 'gasto', 'conta', 'nubank', 'Moradia', 'Aluguel', 180_000)
    novo(dia(12), 'gasto', 'conta', 'c6', 'Moradia', 'Conta de luz — Enel', entre(140, 260))
    novo(dia(14), 'gasto', 'conta', 'c6', 'Moradia', 'Internet — Vivo Fibra', 11_990)
    novo(dia(1 + Math.floor(rnd() * dias)), 'gasto', 'pix', 'mercadopago', 'Alimentação', 'Pix — Feira do bairro', entre(40, 120))

    // Transferências para outras pessoas
    for (let i = 0; i < 2 + Math.floor(rnd() * 3); i++) {
      novo(dia(1 + Math.floor(rnd() * dias)), 'transferencia', 'pix', escolher(['nubank', 'c6']), 'Transferência',
        `Pix para ${escolher(['Maria Souza', 'João Lima', 'Ana Costa', 'Pedro Alves'])}`, entre(50, 400))
    }

    // Guardado: aplicação e pagamento das faturas (dinheiro que não "sumiu")
    novo(dia(6), 'transferencia', 'pix', 'nubank', 'Investimento', 'Aplicação — CDB 110% CDI', entre(500, 1500), { propria: true })
    for (const cartao of CARTOES) {
      novo(dia(cartao.vencimento), 'transferencia', 'pix', cartao.banco, 'Pagamento de fatura', `Pagamento da fatura ${cartao.nome}`,
        entre(800, 2500), { propria: true })
    }
  }

  return {
    bancos: BANCOS,
    contas: [
      { banco: 'nubank', tipo: 'corrente', saldo: 412_390 },
      { banco: 'nubank', tipo: 'poupanca', saldo: 1_250_000 },
      { banco: 'c6', tipo: 'corrente', saldo: 98_712 },
      { banco: 'mercadopago', tipo: 'corrente', saldo: 23_455 },
      { banco: 'mercadopago', tipo: 'poupanca', saldo: 310_000 },
    ],
    cartoes: CARTOES,
    lancamentos,
    dividas: [
      { id: 1, banco: 'c6', descricao: 'Empréstimo pessoal', total: 1_200_000, restante: 700_000, parcela: 50_000, parcelasRestantes: 14 },
    ],
  }
}
