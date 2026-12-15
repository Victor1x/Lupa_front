import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Dinheiro } from '../../components/Dinheiro'
import { hojeISO, mesDe, rotuloMes, ultimosMeses } from '../../lib/datas'
import { somar } from '../../lib/dinheiro'
import { faturaDoCartao, gastosPorCategoria, resumirMes, ROTULO_TIPO_CONTA, type FiltroGrafico } from './calculos'
import { gerarDadosFalsos } from './dadosFalsos'
import { AbasBancos } from './componentes/AbasBancos'
import { CardCartoes } from './componentes/CardCartoes'
import { GastosPorCartao } from './componentes/GastosPorCartao'
import { GastosPorCategoria } from './componentes/GastosPorCategoria'
import { GraficoMensal } from './componentes/GraficoMensal'
import { Kpi } from './componentes/Kpi'
import { QuantoDevo } from './componentes/QuantoDevo'
import { SaldoPorTipo } from './componentes/SaldoPorTipo'
import { TabelaLancamentos } from './componentes/TabelaLancamentos'
import type { TipoConta } from './tipos'

/**
 * Painel com DADOS FALSOS (gerarDadosFalsos). Banco e mês ficam na URL
 * (?banco=nubank&mes=2026-11): dá F5 ou manda o link sem perder o filtro.
 */
export function DashboardPage() {
  const dados = useMemo(() => gerarDadosFalsos(), [])
  const [params, setParams] = useSearchParams()
  const [filtroGrafico, setFiltroGrafico] = useState<FiltroGrafico>('gastos')

  const mesAtual = mesDe(hojeISO())
  const meses = ultimosMeses(mesAtual, 12)
  const banco = dados.bancos.some((b) => b.id === params.get('banco')) ? (params.get('banco') as string) : 'todos'
  const mes = meses.includes(params.get('mes') ?? '') ? (params.get('mes') as string) : mesAtual

  const mudar = (chave: 'banco' | 'mes', valor: string, padrao: string) =>
    setParams((p) => {
      if (valor === padrao) p.delete(chave)
      else p.set(chave, valor)
      return p
    })

  // Tudo abaixo já filtrado pelo banco escolhido
  const doBanco = <T extends { banco: string }>(itens: T[]) => (banco === 'todos' ? itens : itens.filter((i) => i.banco === banco))
  const bancos = banco === 'todos' ? dados.bancos : dados.bancos.filter((b) => b.id === banco)
  const lancamentos = doBanco(dados.lancamentos)
  const contas = doBanco(dados.contas)
  const cartoes = doBanco(dados.cartoes)
  const dividas = doBanco(dados.dividas)

  const resumo = resumirMes(lancamentos, mes)
  const saldoTotal = somar(contas, (c) => c.saldo)
  const cartoesDoMes = cartoes.map((c) => ({ ...c, fatura: faturaDoCartao(lancamentos, c, mes) }))
  // "Quanto devo" é sempre de hoje: a fatura aberta (mês atual) de cada cartão + empréstimos
  const faturasAbertas = cartoes.map((c) => ({ ...c, fatura: faturaDoCartao(lancamentos, c, mesAtual) }))
  const totalFaturas = somar(faturasAbertas, (c) => Math.max(0, c.fatura))
  const totalDividas = somar(dividas, (d) => d.restante)
  const rotulo = mes === mesAtual ? 'do mês' : `de ${rotuloMes(mes)}`
  const rotuloFatura = mes === mesAtual ? 'Fatura atual' : `Fatura de ${rotuloMes(mes)}`

  return (
    <>
      <nav className="abas">
        <AbasBancos bancos={dados.bancos} ativo={banco} aoEscolher={(b) => mudar('banco', b, 'todos')} />
        <div className="barra-mes">
          <label>
            Mês
            <select value={mes} onChange={(e) => mudar('mes', e.target.value, mesAtual)}>
              {[...meses].reverse().map((m) => (
                <option key={m} value={m}>
                  {rotuloMes(m)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </nav>

      <main className="conteudo">
        <p className="aviso info" role="note">
          🧪 Dados de exemplo: o painel ainda não está ligado à API. Os números mudam quando as contas e os cartões
          existirem no back.
        </p>

        {mes !== mesAtual && (
          <div className="mes-global">
            Mostrando <b>{rotuloMes(mes)}</b> em toda a página
            <button type="button" className="link" onClick={() => mudar('mes', mesAtual, mesAtual)}>
              voltar ao mês atual
            </button>
          </div>
        )}

        <section className="grid-kpi">
          <Kpi
            icone="🏦"
            titulo="Saldo total"
            valor={<Dinheiro centavos={saldoTotal} />}
            linhas={(Object.keys(ROTULO_TIPO_CONTA) as TipoConta[]).map((t) => (
              <>
                {ROTULO_TIPO_CONTA[t]}: <Dinheiro centavos={somar(contas.filter((c) => c.tipo === t), (c) => c.saldo)} />
              </>
            ))}
          />
          <Kpi
            icone="🧾"
            titulo={`Gastos ${rotulo}`}
            valor={<Dinheiro centavos={resumo.gastos} sinal="saida" />}
            linhas={[
              <>No cartão: <Dinheiro centavos={resumo.gastosCartao} /></>,
              <>Débito e Pix: <Dinheiro centavos={resumo.gastos - resumo.gastosCartao} /></>,
            ]}
          />
          <Kpi
            icone="🔁"
            titulo={`Transferências ${rotulo}`}
            valor={<Dinheiro centavos={resumo.transferencias} />}
            linhas={[
              <>{resumo.qtdTransferencias} para outras pessoas</>,
              <>Guardado/entre minhas contas: <Dinheiro centavos={resumo.guardado} /></>,
            ]}
          />
          <Kpi
            icone="⚠️"
            titulo="Quanto devo"
            valor={<Dinheiro centavos={totalFaturas + totalDividas} sinal="saida" />}
            linhas={[
              <>Faturas abertas: <Dinheiro centavos={totalFaturas} /></>,
              <>Empréstimos: <Dinheiro centavos={totalDividas} /></>,
            ]}
          />
        </section>

        <section className="grid-2">
          <GraficoMensal
            lancamentos={lancamentos}
            meses={meses}
            bancos={bancos}
            filtro={filtroGrafico}
            aoMudarFiltro={setFiltroGrafico}
            aoEscolherMes={(m) => mudar('mes', m, mesAtual)}
          />
          <GastosPorCartao
            faturas={cartoesDoMes.map((c) => ({ id: c.id, nome: c.nome, banco: c.banco, valor: c.fatura }))}
            bancos={dados.bancos}
            rotulo={rotuloFatura}
          />
        </section>

        <section className="grid-3">
          <CardCartoes cartoes={cartoesDoMes} bancos={dados.bancos} rotulo={rotuloFatura.toLowerCase()} />
          <SaldoPorTipo contas={contas} bancos={bancos} />
          <QuantoDevo faturas={faturasAbertas} dividas={dividas} total={totalFaturas + totalDividas} bancos={dados.bancos} />
        </section>

        <GastosPorCategoria categorias={gastosPorCategoria(lancamentos, mes)} rotulo={mes === mesAtual ? 'Mês atual' : rotuloMes(mes)} />

        <TabelaLancamentos lancamentos={lancamentos} mes={mes} bancos={dados.bancos} cartoes={dados.cartoes} />
      </main>
    </>
  )
}
