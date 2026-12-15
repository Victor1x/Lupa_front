import { Dinheiro } from '../../../components/Dinheiro'
import type { Banco, Cartao, Divida } from '../tipos'

type Props = {
  faturas: (Cartao & { fatura: number })[]
  dividas: Divida[]
  total: number
  bancos: Banco[]
}

/** Faturas abertas + empréstimos, com barra de quanto já foi pago. */
export function QuantoDevo({ faturas, dividas, total, bancos }: Props) {
  const nome = (banco: string) => bancos.find((b) => b.id === banco)?.nome ?? banco

  return (
    <div className="card">
      <div className="card-topo">
        <h2>Quanto devo</h2>
        <b><Dinheiro centavos={total} sinal="saida" /></b>
      </div>
      {faturas.filter((c) => c.fatura > 0).map((c) => (
        <div key={c.id} className="divida">
          <div>
            <b>Fatura {c.nome}</b>
            <small>vence dia {c.vencimento}</small>
          </div>
          <Dinheiro centavos={c.fatura} sinal="saida" />
        </div>
      ))}
      {dividas.map((d) => (
        <div key={d.id} className="divida">
          <div>
            <b>{d.descricao}</b>
            <small>
              {nome(d.banco)} · {d.parcelasRestantes}x de <Dinheiro centavos={d.parcela} />
            </small>
            <div className="barra fina" aria-label="Quanto já foi pago">
              <div style={{ width: `${((d.total - d.restante) / d.total) * 100}%`, background: 'var(--pos)' }} />
            </div>
          </div>
          <Dinheiro centavos={d.restante} sinal="saida" />
        </div>
      ))}
      {total === 0 && <p className="vazio">Nada a pagar. 🎉</p>}
    </div>
  )
}
