import { Dinheiro } from '../../../components/Dinheiro'
import type { Banco, Cartao } from '../tipos'

type Props = { cartoes: (Cartao & { fatura: number })[]; bancos: Banco[]; rotulo: string }

export function CardCartoes({ cartoes, bancos, rotulo }: Props) {
  const cor = (banco: string) => bancos.find((b) => b.id === banco)?.cor ?? '#888'

  return (
    <div className="card">
      <div className="card-topo">
        <h2>Cartões</h2>
      </div>
      {cartoes.length === 0 && <p className="vazio">Nenhum cartão neste banco.</p>}
      <div className="rolagem" tabIndex={0} aria-label="Lista de cartões">
        {cartoes.map((c) => {
          const uso = Math.min(100, Math.max(0, (c.fatura / c.limite) * 100))
          return (
            <div key={c.id} className="cartao" style={{ ['--cor' as string]: cor(c.banco) }}>
              <div className="cartao-linha">
                <div>
                  <b>{c.nome}</b>
                  <small>•••• {c.final} · fecha dia {c.fechamento} · vence dia {c.vencimento}</small>
                </div>
                <span className="valor-fatura">
                  <b><Dinheiro centavos={c.fatura} /></b>
                  <small>{rotulo}</small>
                </span>
              </div>
              <div className="barra" role="progressbar" aria-valuenow={Math.round(uso)} aria-valuemin={0} aria-valuemax={100} aria-label={`Uso do limite de ${c.nome}`}>
                <div style={{ width: `${uso}%` }} />
              </div>
              <small>
                Limite disponível: <Dinheiro centavos={c.limite - c.fatura} /> de <Dinheiro centavos={c.limite} />
              </small>
            </div>
          )
        })}
      </div>
    </div>
  )
}
