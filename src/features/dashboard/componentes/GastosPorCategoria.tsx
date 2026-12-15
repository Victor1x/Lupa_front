import { Dinheiro } from '../../../components/Dinheiro'

export function GastosPorCategoria({ categorias, rotulo }: { categorias: { nome: string; valor: number }[]; rotulo: string }) {
  const maior = Math.max(1, ...categorias.map((c) => c.valor))

  return (
    <section className="card">
      <div className="card-topo">
        <h2>Gastos por categoria</h2>
        <span className="tag">{rotulo}</span>
      </div>
      <div className="categorias">
        {categorias.length === 0 && <p className="vazio">Nenhum gasto neste mês.</p>}
        {categorias.map((c) => (
          <div key={c.nome} className="cat-linha">
            <span>{c.nome}</span>
            <div className="barra">
              <div style={{ width: `${(Math.max(0, c.valor) / maior) * 100}%` }} />
            </div>
            <b><Dinheiro centavos={c.valor} /></b>
          </div>
        ))}
      </div>
    </section>
  )
}
