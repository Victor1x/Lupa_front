import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Dinheiro } from '../../../components/Dinheiro'
import { rotuloMes } from '../../../lib/datas'
import { formatarCentavos, formatarCurto, somar } from '../../../lib/dinheiro'
import { usePreferencias } from '../../preferencias/contexto'
import { FILTROS_GRAFICO, serieMensal, type FiltroGrafico } from '../calculos'
import type { Banco, Lancamento } from '../tipos'

type Props = {
  lancamentos: Lancamento[]
  meses: string[]
  bancos: Banco[]
  filtro: FiltroGrafico
  aoMudarFiltro: (f: FiltroGrafico) => void
  aoEscolherMes: (mes: string) => void
}

const ESTILO_TOOLTIP = { background: 'var(--card)', border: '1px solid var(--borda)', borderRadius: 8 }

/** Barras empilhadas por banco nos últimos 12 meses. Clicar numa barra escolhe o mês da página. */
export function GraficoMensal({ lancamentos, meses, bancos, filtro, aoMudarFiltro, aoEscolherMes }: Props) {
  const { ocultarValores } = usePreferencias()
  const serie = serieMensal(lancamentos, meses, bancos.map((b) => b.id), filtro)
  const total = somar(serie, (linha) => somar(bancos, (b) => Number(linha[b.id])))
  const nome = (id: string) => bancos.find((b) => b.id === id)?.nome ?? id
  const atual = FILTROS_GRAFICO[filtro]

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

      <p className="resumo-grafico">
        Total: <b><Dinheiro centavos={total} /></b>
        <small>Clique numa barra para ver aquele mês na página toda.</small>
      </p>
      <p className="explica-filtro">{atual.explica}</p>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={serie}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          onClick={(e) => {
            const indice = Number(e?.activeTooltipIndex ?? -1)
            if (indice >= 0 && meses[indice]) aoEscolherMes(meses[indice])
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
            labelFormatter={(mes) => rotuloMes(String(mes))}
            contentStyle={ESTILO_TOOLTIP}
            cursor={{ fill: 'var(--hover)' }}
          />
          <Legend formatter={(id) => nome(String(id))} />
          {bancos.map((b, i) => (
            <Bar key={b.id} dataKey={b.id} stackId="bancos" fill={b.cor} radius={i === bancos.length - 1 ? [4, 4, 0, 0] : 0} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
