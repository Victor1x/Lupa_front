import { Dinheiro } from '../../../components/Dinheiro'
import type { Categorias } from '../tipos'

type Props = { dados: Categorias; rotulo: string }

export function GastosPorCategoria({ dados, rotulo }: Props) {
  // Largura da barra proporcional ao maior valor: só desenho.
  const maior = Math.max(1, ...dados.categorias.map((c) => c.valor))

  return (
    <section className="card">
      <div className="card-topo">
        <h2>Gastos por categoria</h2>
        <span className="tag">{rotulo}</span>
      </div>
      <div className="categorias">
        {dados.categorias.map((c) => (
          <div key={c.slug ?? 'sem'} className="cat-linha" title={`${c.quantidade} lançamento(s)`}>
            <span>
              <span aria-hidden="true">{c.icone}</span> {c.nome}
            </span>
            <div className="barra">
              <div style={{ width: `${(Math.max(0, c.valor) / maior) * 100}%`, background: c.cor }} />
            </div>
            <b><Dinheiro centavos={c.valor} /></b>
          </div>
        ))}
      </div>
    </section>
  )
}
