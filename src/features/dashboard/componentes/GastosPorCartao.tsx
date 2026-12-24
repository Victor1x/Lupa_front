import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Dinheiro } from '../../../components/Dinheiro'
import { formatarCentavos } from '../../../lib/dinheiro'
import { usePreferencias } from '../../preferencias/contexto'
import type { Banco, CartaoDoMes, FatiaDoCartao } from '../tipos'

type Props = {
  cartoes: CartaoDoMes[]
  bancoDe: (slug: string) => Banco | undefined
  rotulo: string
  /** Clique numa fatia ou na legenda: a fatura do cartão (só do número, se a fatia for de um número) */
  aoAbrirFatura: (cartao: CartaoDoMes, numero: number | null) => void
}

/** Texto da legenda (igual ao Pindaíba); as fatias e os valores vêm prontos do back. */
function nomeDaFatia(c: CartaoDoMes, f: FatiaDoCartao): string {
  switch (f.tipo) {
    case 'cartao':
      return c.nome
    case 'final':
      return f.apelido ? `${f.apelido} •• ${f.final}` : `${c.nome} •• ${f.final}${f.virtual ? ' (virtual)' : ''}`
    case 'outros':
      return `${c.nome} · outros ${f.quantidade} ${f.virtual ? 'virtuais' : 'cartões'}`
    case 'sem_numero':
      return `${c.nome} · sem número do cartão`
  }
}

/** Mesmo banco em tons: a maior fatia na cor cheia, as seguintes mais claras. */
function opacidade(f: FatiaDoCartao, posicao: number): number {
  if (f.tipo === 'outros') return 0.25
  if (f.tipo === 'sem_numero') return 0.18
  return Math.max(0.35, 1 - posicao * 0.15)
}

export function GastosPorCartao({ cartoes, bancoDe, rotulo, aoAbrirFatura }: Props) {
  const { ocultarValores } = usePreferencias()
  // Só fatias positivas (fatura só de estorno não vira fatia).
  const fatias = cartoes.flatMap((c) =>
    c.fatias
      .filter((f) => f.valor > 0)
      .map((f, i) => ({
        chave: `${c.id}-${f.tipo}-${f.final ?? i}`,
        nome: nomeDaFatia(c, f),
        valor: f.valor,
        cor: bancoDe(c.banco)?.cor ?? '#888',
        opacidade: opacidade(f, i),
        abrir: () => aoAbrirFatura(c, f.tipo === 'final' ? (c.finais.find((n) => n.final === f.final)?.id ?? null) : null),
      })),
  )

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
              <Pie
                data={fatias}
                dataKey="valor"
                nameKey="nome"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={2}
                onClick={(_, indice) => fatias[indice]?.abrir()}
                style={{ cursor: 'pointer' }}
              >
                {fatias.map((f) => (
                  <Cell key={f.chave} fill={f.cor} fillOpacity={f.opacidade} />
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
              <li key={f.chave}>
                <button type="button" className="legenda-item" onClick={f.abrir} title="Ver a fatura deste cartão">
                  <span className="quad" style={{ background: f.cor, opacity: f.opacidade }} />
                  {f.nome}
                  <b>
                    <Dinheiro centavos={f.valor} />
                  </b>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
