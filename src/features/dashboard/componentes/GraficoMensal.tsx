import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Dinheiro } from '../../../components/Dinheiro'
import { dataBR, rotuloMes } from '../../../lib/datas'
import { formatarCentavos, formatarCurto } from '../../../lib/dinheiro'
import { usePreferencias } from '../../preferencias/contexto'
import { FILTROS_GRAFICO } from '../rotulos'
import type { Banco, FiltroGrafico, GastosDiarios, GastosMensais } from '../tipos'

type Props = {
  /** `null` = o filtro não tem nada nos 12 meses */
  dados: GastosMensais | null
  mes: string
  bancoDe: (slug: string) => Banco | undefined
  filtro: FiltroGrafico
  aoMudarFiltro: (f: FiltroGrafico) => void
  aoEscolherMes: (mes: string) => void
  /** Meses do seletor do topo (do mais novo ao mais antigo) */
  meses: string[]
  /** Dia a dia do mês escolhido (clique numa barra). `undefined` = carregando; `null` = nada no mês */
  diaADia: boolean
  diario?: GastosDiarios | null
  /** A rota do dia a dia falhou (rede, 500, rota inexistente): mostra o aviso em vez de "Carregando…" */
  erroDiario?: boolean
  aoVoltar: () => void
  aoAbrirDia: (dia: string) => void
}

const ESTILO_TOOLTIP = { background: 'var(--card)', border: '1px solid var(--borda)', borderRadius: 8 }

/** Rótulo do eixo no dia a dia: o dia (1, 2…) ou a data inteira para dias de fora do mês (28/11). */
const rotuloDia = (dia: string, mes: string) => (dia.startsWith(mes) ? String(Number(dia.slice(8))) : dataBR(dia).slice(0, 5))

/**
 * Barras empilhadas por banco nos 12 meses até o mês escolhido. Clicar numa barra escolhe o mês
 * da página e mostra aquele mês dia a dia; clicar num dia abre o que saiu nele (igual ao Pindaíba).
 */
export function GraficoMensal({ dados, mes, bancoDe, filtro, aoMudarFiltro, aoEscolherMes, meses, diaADia, diario, erroDiario = false, aoVoltar, aoAbrirDia }: Props) {
  const { ocultarValores } = usePreferencias()
  const atual = FILTROS_GRAFICO[filtro]
  const bancos = dados?.bancos ?? []
  const serie = diaADia
    ? (diario?.dias ?? []).map((d) => ({ chave: d.dia, rotulo: rotuloDia(d.dia, mes), ...d.por_banco }))
    : (dados?.meses ?? []).map((m) => ({ chave: m.mes, rotulo: rotuloMes(m.mes), ...m.por_banco }))
  const bancosDaSerie = diaADia ? (diario?.bancos ?? []) : bancos
  const doMes = dados?.meses.find((m) => m.mes === mes)
  const nome = (slug: string) => bancoDe(slug)?.nome ?? slug

  return (
    <div className="card">
      <div className="card-topo">
        <h2>{atual.entrada ? 'Receitas mensais' : 'Gastos mensais'}</h2>
        <select
          value={diaADia ? mes : '12m'}
          onChange={(e) => (e.target.value === '12m' ? aoVoltar() : aoEscolherMes(e.target.value))}
          aria-label="Período do gráfico"
        >
          <option value="12m">Últimos 12 meses</option>
          {meses.map((m) => (
            <option key={m} value={m}>
              {rotuloMes(m)} (dia a dia)
            </option>
          ))}
        </select>
      </div>

      <div className="seg seg-filtros" role="group" aria-label="O que o gráfico soma">
        {(Object.entries(FILTROS_GRAFICO) as [FiltroGrafico, (typeof FILTROS_GRAFICO)[FiltroGrafico]][]).map(([chave, f]) => (
          <button
            key={chave}
            type="button"
            className={`${filtro === chave ? 'ativo' : ''} ${f.entrada ? 'entrada' : ''}`}
            aria-pressed={filtro === chave}
            title={f.explica}
            onClick={() => aoMudarFiltro(chave)}
          >
            {f.rotulo}
          </button>
        ))}
      </div>

      <p className="explica-filtro">{atual.explica}</p>

      {diaADia ? (
        <p className="resumo-grafico">
          Total em {rotuloMes(mes)}: <b><Dinheiro centavos={diario?.total ?? 0} /></b>
          <small>Clique num dia para ver o que {atual.entrada ? 'entrou' : 'saiu'}.</small>
          <button type="button" className="link" onClick={aoVoltar}>
            ← voltar aos 12 meses
          </button>
        </p>
      ) : null}

      {diaADia && erroDiario ? (
        <p className="aviso">Não foi possível carregar {rotuloMes(mes)} dia a dia. Tente de novo em instantes.</p>
      ) : diaADia && diario === undefined ? (
        <p className="vazio">Carregando…</p>
      ) : diaADia && diario === null ? (
        <p className="vazio">Nada em {atual.rotulo.toLowerCase()} em {rotuloMes(mes)}.</p>
      ) : !diaADia && dados === null ? (
        <p className="vazio">Nada em {atual.rotulo.toLowerCase()} nos últimos 12 meses.</p>
      ) : (
        <>
          {!diaADia && (
            <p className="resumo-grafico">
              Em {rotuloMes(mes)}: <b><Dinheiro centavos={doMes?.total ?? 0} /></b>
              <small>Clique numa barra para ver o mês dia a dia.</small>
            </p>
          )}

          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={serie}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              onClick={(e) => {
                const indice = Number(e?.activeTooltipIndex ?? -1)
                const ponto = indice >= 0 ? serie[indice] : undefined
                if (!ponto) return
                if (diaADia) aoAbrirDia(ponto.chave)
                else aoEscolherMes(ponto.chave)
              }}
              style={{ cursor: 'pointer' }}
            >
              <CartesianGrid vertical={false} stroke="var(--borda)" />
              <XAxis dataKey="rotulo" interval={diaADia ? 'preserveStartEnd' : 0} tick={{ fill: 'var(--texto-2)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v: number) => (ocultarValores ? '' : formatarCurto(v))}
                tick={{ fill: 'var(--texto-2)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={64}
              />
              <Tooltip
                formatter={(valor, banco) => [ocultarValores ? 'R$ •••••' : formatarCentavos(Number(valor)), nome(String(banco))]}
                labelFormatter={(_, itens) => {
                  const chave = String(itens?.[0]?.payload?.chave ?? '')
                  return diaADia ? dataBR(chave) : rotuloMes(chave)
                }}
                contentStyle={ESTILO_TOOLTIP}
                cursor={{ fill: 'var(--hover)' }}
              />
              <Legend formatter={(slug) => nome(String(slug))} />
              {bancosDaSerie.map((slug, i) => (
                <Bar key={slug} dataKey={slug} stackId="bancos" fill={bancoDe(slug)?.cor ?? 'var(--barra)'} radius={i === bancosDaSerie.length - 1 ? [4, 4, 0, 0] : 0} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  )
}
