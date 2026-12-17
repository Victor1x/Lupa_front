import { Dinheiro } from '../../../components/Dinheiro'
import { percentual } from '../rotulos'
import type { Banco, CartaoDoMes } from '../tipos'

type Props = { cartoes: CartaoDoMes[]; bancoDe: (slug: string) => Banco | undefined; rotulo: string }

export function CardCartoes({ cartoes, bancoDe, rotulo }: Props) {
  return (
    <div className="card">
      <div className="card-topo">
        <h2>Cartões</h2>
      </div>
      <div className="rolagem" tabIndex={0} aria-label="Lista de cartões">
        {cartoes.map((c) => (
          <div key={c.id} className="cartao" style={{ ['--cor' as string]: bancoDe(c.banco)?.cor ?? '#888' }}>
            <div className="cartao-linha">
              <div>
                <b>{c.nome}</b>
                <small>fecha dia {c.dia_fechamento} · vence dia {c.dia_vencimento}</small>
              </div>
              <span className="valor-fatura">
                <b><Dinheiro centavos={c.fatura} /></b>
                <small>{rotulo}</small>
              </span>
            </div>
            <div
              className="barra"
              role="progressbar"
              aria-valuenow={Math.round(c.uso_limite)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Uso do limite de ${c.nome}: ${percentual(c.uso_limite)}`}
            >
              <div style={{ width: `${c.uso_limite}%` }} />
            </div>
            <small>
              Limite disponível: <Dinheiro centavos={c.disponivel} /> de <Dinheiro centavos={c.limite} /> · em aberto{' '}
              <Dinheiro centavos={c.em_aberto} />
            </small>
            {c.finais.length > 0 && (
              <ul className="finais">
                {c.finais.map((f) => (
                  <li key={f.final}>
                    •••• {f.final}
                    {f.virtual && <span className="tag">virtual</span>}
                    {f.apelido && <small> {f.apelido}</small>}
                    <b><Dinheiro centavos={f.valor} /></b>
                  </li>
                ))}
              </ul>
            )}
            {c.aviso && <p className="aviso info">{c.aviso}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}
