import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Dinheiro } from '../../../components/Dinheiro'
import { formatarCentavos } from '../../../lib/dinheiro'
import { usePreferencias } from '../../preferencias/contexto'
import type { Banco } from '../tipos'

export type FaturaCartao = { id: number; nome: string; banco: string; valor: number }

type Props = { faturas: FaturaCartao[]; bancos: Banco[]; rotulo: string }

export function GastosPorCartao({ faturas, bancos, rotulo }: Props) {
  const { ocultarValores } = usePreferencias()
  const fatias = faturas.filter((f) => f.valor > 0)
  const cor = (banco: string) => bancos.find((b) => b.id === banco)?.cor ?? '#888'

  return (
    <div className="card">
      <div className="card-topo">
        <h2>Gastos por cartão</h2>
        <span className="tag">{rotulo}</span>
      </div>
      {fatias.length === 0 ? (
        <p className="vazio">Sem gastos no cartão neste mês.</p>
      ) : (
        <div className="donut">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={fatias} dataKey="valor" nameKey="nome" innerRadius={60} outerRadius={95} paddingAngle={2}>
                {fatias.map((f) => (
                  <Cell key={f.id} fill={cor(f.banco)} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => (ocultarValores ? 'R$ •••••' : formatarCentavos(Number(v)))}
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--borda)', borderRadius: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <ul className="legenda">
            {fatias.map((f) => (
              <li key={f.id}>
                <span className="quad" style={{ background: cor(f.banco) }} />
                {f.nome}
                <b><Dinheiro centavos={f.valor} /></b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
