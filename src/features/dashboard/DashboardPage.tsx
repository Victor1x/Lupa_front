import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { Dinheiro } from '../../components/Dinheiro'
import { chaves } from '../../lib/chaves'
import { hojeISO, mesDe, rotuloMes, ultimosMeses } from '../../lib/datas'
import { consultaDoPainel } from '../../lib/erros'
import {
  buscarCartoes,
  buscarCategorias,
  buscarGastosDiarios,
  buscarGastosMensais,
  buscarQuantoDevo,
  buscarResumo,
  buscarSaldos,
  listarBancos,
  ultimosLancamentos,
  type FiltrosPainel,
} from './api'
import { AbasBancos } from './componentes/AbasBancos'
import { CardCartoes } from './componentes/CardCartoes'
import { CardConsulta } from './componentes/CardConsulta'
import { GastosPorCartao } from './componentes/GastosPorCartao'
import { GastosPorCategoria } from './componentes/GastosPorCategoria'
import { GraficoMensal } from './componentes/GraficoMensal'
import { JanelaDia } from './componentes/JanelaDia'
import { JanelaFatura } from './componentes/JanelaFatura'
import { Kpi } from './componentes/Kpi'
import { Parcelamentos } from './componentes/Parcelamentos'
import { QuantoDevo } from './componentes/QuantoDevo'
import { SaldoPorTipo } from './componentes/SaldoPorTipo'
import { TabelaLancamentos } from './componentes/TabelaLancamentos'
import { ROTULO_TIPO_CONTA } from './rotulos'
import { EditarLancamento } from '../lancamentos/componentes/EditarLancamento'
import type { Lancamento as LancamentoCompleto } from '../lancamentos/tipos'
import type { CartaoDoMes, FiltroGrafico } from './tipos'

/** Quantos lançamentos o painel mostra (decisão 4 da nota 15). */
const RECENTES = 10

/** Valor do KPI conforme o estado da consulta: carregando, erro, sem dados ou o valor. */
function valorDoKpi<T>(consulta: UseQueryResult<T | null>, mostrar: (dados: T) => ReactNode, vazio: ReactNode): ReactNode {
  if (consulta.isPending) return '…'
  if (consulta.isError) return '—'
  return consulta.data === null ? vazio : mostrar(consulta.data)
}

function linhasDoKpi<T>(consulta: UseQueryResult<T | null>, linhas: (dados: T) => ReactNode[], vazio: string): ReactNode[] {
  if (consulta.isError) return ['Não foi possível carregar.']
  if (consulta.isPending) return []
  return consulta.data === null ? [vazio] : linhas(consulta.data)
}

/**
 * Painel com os dados do back (nota 15): cada card chama a sua rota do /v1/painel e só mostra
 * o que vem. Banco e mês ficam na URL (?banco=c6&mes=2026-11): F5 ou link sem perder o filtro.
 */
export function DashboardPage() {
  const [params, setParams] = useSearchParams()
  const [filtroGrafico, setFiltroGrafico] = useState<FiltroGrafico>('gastos')
  /** Gráfico do mês dia a dia (clique numa barra), o dia aberto, a fatura aberta e o lançamento em edição */
  const [diaADia, setDiaADia] = useState(false)
  const [diaAberto, setDiaAberto] = useState<string | null>(null)
  const [faturaAberta, setFaturaAberta] = useState<{ cartao: CartaoDoMes; numero: number | null } | null>(null)
  const [editando, setEditando] = useState<LancamentoCompleto | null>(null)

  const mesAtual = mesDe(hojeISO())
  const meses = ultimosMeses(mesAtual, 12)
  const mes = meses.includes(params.get('mes') ?? '') ? (params.get('mes') as string) : mesAtual

  const todosOsBancos = useQuery({ queryKey: chaves.bancos, queryFn: listarBancos, staleTime: Infinity })
  const lista = todosOsBancos.data ?? []
  const bancoDe = (slug: string) => lista.find((b) => b.slug === slug)

  // Banco da URL que não existe volta para "todos" sem chamar o back com ele (P6).
  const pedido = params.get('banco')
  const banco = pedido && bancoDe(pedido) ? pedido : 'todos'
  const filtroBanco = banco === 'todos' ? undefined : banco
  const doMes: FiltrosPainel = { banco: filtroBanco, mes }
  const deHoje: FiltrosPainel = { banco: filtroBanco }
  const pronto = todosOsBancos.isSuccess

  const mudar = (chave: 'banco' | 'mes', valor: string, padrao: string) =>
    setParams((p) => {
      if (valor === padrao) p.delete(chave)
      else p.set(chave, valor)
      return p
    })

  const painel = <T,>(rota: string, filtros: FiltrosPainel, fn: () => Promise<T>) =>
    ({ queryKey: chaves.painel(rota, filtros), queryFn: consultaDoPainel(fn), enabled: pronto }) as const

  const saldos = useQuery(painel('saldos', deHoje, () => buscarSaldos(deHoje)))
  const resumo = useQuery(painel('resumo', doMes, () => buscarResumo(doMes)))
  const grafico = useQuery(painel(`gastos-mensais:${filtroGrafico}`, doMes, () => buscarGastosMensais(doMes, filtroGrafico)))
  const diario = useQuery({ ...painel(`gastos-diarios:${filtroGrafico}`, doMes, () => buscarGastosDiarios(doMes, filtroGrafico)), enabled: pronto && diaADia })
  const cartoes = useQuery(painel('cartoes', doMes, () => buscarCartoes(doMes)))
  const quantoDevo = useQuery(painel('quanto-devo', deHoje, () => buscarQuantoDevo(deHoje)))
  const categorias = useQuery(painel('categorias', doMes, () => buscarCategorias(doMes)))
  const recentes = useQuery({
    queryKey: chaves.lancamentos({ ...doMes, per_page: RECENTES }),
    queryFn: () => ultimosLancamentos(doMes, RECENTES),
    enabled: pronto,
  })

  // Abas: só os bancos em que você tem algo (decisão 1), pelas consultas sem filtro de banco.
  const saldosDeTodos = useQuery(painel('saldos', {}, () => buscarSaldos({})))
  const graficoDeTodos = useQuery(painel('gastos-mensais:gastos', { mes: mesAtual }, () => buscarGastosMensais({ mes: mesAtual }, 'gastos')))
  const comDados = new Set([...(saldosDeTodos.data?.por_banco.map((b) => b.banco) ?? []), ...(graficoDeTodos.data?.bancos ?? [])])
  const abas = lista.filter((b) => comDados.has(b.slug) || b.slug === banco)

  const rotulo = mes === mesAtual ? 'do mês' : `de ${rotuloMes(mes)}`
  const rotuloFatura = mes === mesAtual ? 'Fatura atual' : `Fatura de ${rotuloMes(mes)}`

  return (
    <>
      <nav className="abas">
        <AbasBancos bancos={abas} ativo={banco} aoEscolher={(b) => mudar('banco', b, 'todos')} />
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
        {todosOsBancos.isError && <p className="aviso">Não foi possível carregar os bancos. Recarregue a página.</p>}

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
            valor={valorDoKpi(saldos, (s) => <Dinheiro centavos={s.total} />, <Dinheiro centavos={0} />)}
            linhas={linhasDoKpi(
              saldos,
              (s) =>
                s.por_tipo.map((t) => (
                  <>
                    {ROTULO_TIPO_CONTA[t.tipo]}: <Dinheiro centavos={t.valor} />
                  </>
                )),
              'Nenhuma conta cadastrada.',
            )}
          />
          <Kpi
            icone="🧾"
            titulo={`Gastos ${rotulo}`}
            valor={valorDoKpi(resumo, (r) => <Dinheiro centavos={r.gastos} className="neg" />, <Dinheiro centavos={0} />)}
            linhas={linhasDoKpi(
              resumo,
              (r) => [
                <>No cartão: <Dinheiro centavos={r.gastos_cartao} /></>,
                <>Débito e Pix: <Dinheiro centavos={r.gastos_fora_cartao} /></>,
              ],
              'Sem lançamentos neste mês.',
            )}
          />
          <Kpi
            icone="🔁"
            titulo={`Transferências ${rotulo}`}
            valor={valorDoKpi(resumo, (r) => <Dinheiro centavos={r.transferencias} />, <Dinheiro centavos={0} />)}
            linhas={linhasDoKpi(
              resumo,
              (r) => [
                <>{r.qtd_transferencias} para outras pessoas</>,
                <>Guardado/entre minhas contas: <Dinheiro centavos={r.guardado} /></>,
                <>Faturas pagas: <Dinheiro centavos={r.faturas_pagas} /></>,
              ],
              'Sem lançamentos neste mês.',
            )}
          />
          <Kpi
            icone="⚠️"
            titulo="Quanto devo"
            valor={valorDoKpi(quantoDevo, (q) => <Dinheiro centavos={q.total} sinal="saida" />, <Dinheiro centavos={0} />)}
            linhas={linhasDoKpi(
              quantoDevo,
              (q) => [
                <>Faturas abertas: <Dinheiro centavos={q.total_faturas} /></>,
                <>Empréstimos: <Dinheiro centavos={q.total_dividas} /></>,
              ],
              'Você não deve nada. 🎉',
            )}
          />
        </section>

        <section className="grid-2">
          <CardConsulta
            titulo="Gastos mensais"
            consulta={grafico}
            vazio=""
            seVazio={
              <GraficoMensal dados={null} mes={mes}
                bancoDe={bancoDe}
                filtro={filtroGrafico}
                aoMudarFiltro={setFiltroGrafico}
                aoEscolherMes={(m) => {
                  mudar('mes', m, mesAtual)
                  setDiaADia(true)
                }}
                meses={[...meses].reverse()}
                diaADia={diaADia}
                diario={diario.data}
                aoVoltar={() => setDiaADia(false)}
                aoAbrirDia={setDiaAberto}
              />
            }
          >
            {(dados) => (
              <GraficoMensal dados={dados} mes={mes}
                bancoDe={bancoDe}
                filtro={filtroGrafico}
                aoMudarFiltro={setFiltroGrafico}
                aoEscolherMes={(m) => {
                  mudar('mes', m, mesAtual)
                  setDiaADia(true)
                }}
                meses={[...meses].reverse()}
                diaADia={diaADia}
                diario={diario.data}
                aoVoltar={() => setDiaADia(false)}
                aoAbrirDia={setDiaAberto}
              />
            )}
          </CardConsulta>
          <CardConsulta titulo="Gastos por cartão" consulta={cartoes} vazio="Sem gastos no cartão neste mês.">
            {(dados) => <GastosPorCartao cartoes={dados.cartoes} bancoDe={bancoDe} rotulo={rotuloFatura} aoAbrirFatura={(cartao, numero) => setFaturaAberta({ cartao, numero })} />}
          </CardConsulta>
        </section>

        <section className="grid-3">
          <CardConsulta titulo="Cartões" consulta={cartoes} vazio="Nenhum cartão com compras neste mês.">
            {(dados) => <CardCartoes cartoes={dados.cartoes} bancoDe={bancoDe} rotulo={rotuloFatura.toLowerCase()} aoAbrirFatura={(cartao) => setFaturaAberta({ cartao, numero: null })} />}
          </CardConsulta>
          <CardConsulta titulo="Saldo por tipo" consulta={saldos} vazio="Nenhuma conta cadastrada.">
            {(dados) => <SaldoPorTipo saldos={dados} bancoDe={bancoDe} />}
          </CardConsulta>
          <CardConsulta titulo="Quanto devo" consulta={quantoDevo} vazio="Você não deve nada. 🎉">
            {(dados) => <QuantoDevo dados={dados} bancoDe={bancoDe} />}
          </CardConsulta>
        </section>

        <Parcelamentos banco={filtroBanco} bancoDe={bancoDe} pronto={pronto} />

        <CardConsulta titulo="Gastos por categoria" consulta={categorias} vazio="Nenhum gasto neste mês.">
          {(dados) => <GastosPorCategoria dados={dados} rotulo={mes === mesAtual ? 'Mês atual' : rotuloMes(mes)} />}
        </CardConsulta>

        <CardConsulta titulo="Lançamentos recentes" consulta={recentes} vazio="Nenhum lançamento neste mês.">
          {(pagina) => <TabelaLancamentos pagina={pagina} bancoDe={bancoDe} mes={mes} banco={filtroBanco} />}
        </CardConsulta>
        {diaAberto && (
          <JanelaDia
            dia={diaAberto}
            filtros={doMes}
            filtro={filtroGrafico}
            bancoDe={bancoDe}
            aoFechar={() => setDiaAberto(null)}
            aoAbrir={(l) => {
              setDiaAberto(null)
              setEditando(l)
            }}
          />
        )}
        {faturaAberta && (
          <JanelaFatura
            cartao={faturaAberta.cartao}
            competencia={mes}
            final={faturaAberta.numero}
            bancoDe={bancoDe}
            aoFechar={() => setFaturaAberta(null)}
            aoAbrir={(l) => {
              setFaturaAberta(null)
              setEditando(l)
            }}
          />
        )}
        {editando && <EditarLancamento lancamento={editando} aoFechar={() => setEditando(null)} />}
      </main>
    </>
  )
}
