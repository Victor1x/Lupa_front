import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Dinheiro } from '../../../components/Dinheiro'
import { rotuloMes } from '../../../lib/datas'
import { formatarCentavos, formatarCurto } from '../../../lib/dinheiro'
import { usePreferencias } from '../../preferencias/contexto'
import { FILTROS_GRAFICO } from '../rotulos'
import type { Banco, FiltroGrafico, GastosMensais } from '../tipos'

type Props = {
  /** `null` = o filtro não tem nada nos 12 meses */
  dados: GastosMensais | null
  mes: string
  bancoDe: (slug: string) => Banco | undefined
  filtro: FiltroGrafico
  aoMudarFiltro: (f: FiltroGrafico) => void
  aoEscolherMes: (mes: string) => void
}

const ESTILO_TOOLTIP = { background: 'var(--card)', border: '1px solid var(--borda)', borderRadius: 8 }

/** Barras empilhadas por banco nos 12 meses até o mês escolhido. Clicar numa barra escolhe o mês da página. */
export function GraficoMensal({ dados, mes, bancoDe, filtro, aoMudarFiltro, aoEscolherMes }: Props) {
  const { ocultarValores } = usePreferencias()
  const atual = FILTROS_GRAFICO[filtro]
  const bancos = dados?.bancos ?? []
  const serie = (dados?.meses ?? []).map((m) => ({ mes: m.mes, ...m.por_banco }))
  const doMes = dados?.meses.find((m) => m.mes === mes)
  const nome = (slug: string) => bancoDe(slug)?.nome ?? slug

  return (
    <div className="card">
      <div className="card-topo">
        <h2>{atual.entrada ? 'Receitas mensais' : 'Gastos mensais'}</h2>
        <span className="tag">Últimos 12 meses</span>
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

      {dados === null ? (
        <p className="vazio">Nada em {atual.rotulo.toLowerCase()} nos últimos 12 meses.</p>
      ) : (
        <>
          <p className="resumo-grafico">
            Em {rotuloMes(mes)}: <b><Dinheiro centavos={doMes?.total ?? 0} /></b>
            <small>Clique numa barra para ver aquele mês na página toda.</small>
          </p>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={serie}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              onClick={(e) => {
                const indice = Number(e?.activeTooltipIndex ?? -1)
                if (indice >= 0 && serie[indice]) aoEscolherMes(serie[indice].mes)
              }}
              style={{ cursor: 'pointer' }}
            >
              <CartesianGrid vertical={false} stroke="var(--borda)" />
              <XAxis dataKey="mes" tickFormatter={rotuloMes} interval={0} tick={{ fill: 'var(--texto-2)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v: number) => (ocultarValores ? '' : formatarCurto(v))}
                tick={{ fill: 'var(--texto-2)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={64}
              />
              <Tooltip
                formatter={(valor, banco) => [ocultarValores ? 'R$ •••••' : formatarCentavos(Number(valor)), nome(String(banco))]}
                labelFormatter={(m) => rotuloMes(String(m))}
                contentStyle={ESTILO_TOOLTIP}
                cursor={{ fill: 'var(--hover)' }}
              />
              <Legend formatter={(slug) => nome(String(slug))} />
              {bancos.map((slug, i) => (
                <Bar key={slug} dataKey={slug} stackId="bancos" fill={bancoDe(slug)?.cor ?? 'var(--barra)'} radius={i === bancos.length - 1 ? [4, 4, 0, 0] : 0} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  )
}
