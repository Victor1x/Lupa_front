import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Dinheiro } from '../../../components/Dinheiro'
import { formatarCentavos } from '../../../lib/dinheiro'
import { usePreferencias } from '../../preferencias/contexto'
import type { Banco, CartaoDoMes } from '../tipos'

type Props = { cartoes: CartaoDoMes[]; bancoDe: (slug: string) => Banco | undefined; rotulo: string }

export function GastosPorCartao({ cartoes, bancoDe, rotulo }: Props) {
  const { ocultarValores } = usePreferencias()
  // A pizza só mostra fatias positivas (fatura só de estorno não vira fatia).
  const fatias = cartoes.filter((c) => c.fatura > 0)
  const cor = (slug: string) => bancoDe(slug)?.cor ?? '#888'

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
              <Pie data={fatias} dataKey="fatura" nameKey="nome" innerRadius={60} outerRadius={95} paddingAngle={2}>
                {fatias.map((c) => (
                  <Cell key={c.id} fill={cor(c.banco)} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => (ocultarValores ? 'R$ •••••' : formatarCentavos(Number(v)))}
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--borda)', borderRadius: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <ul className="legenda">
            {fatias.map((c) => (
              <li key={c.id}>
                <span className="quad" style={{ background: cor(c.banco) }} />
                {c.nome}
                <b><Dinheiro centavos={c.fatura} /></b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
