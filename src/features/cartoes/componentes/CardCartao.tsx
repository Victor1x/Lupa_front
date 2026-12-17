import { Dinheiro } from '../../../components/Dinheiro'
import { SeloPluggy } from '../../../components/SeloPluggy'
import type { Banco } from '../../dashboard/tipos'
import type { Cartao } from '../tipos'

type Props = { cartao: Cartao; banco: Banco | undefined; aoAbrir: () => void }

/** Um cartão na lista: cor do banco, limite, dias e números. */
export function CardCartao({ cartao, banco, aoAbrir }: Props) {
  return (
    <button type="button" className="card cartao-item" style={{ ['--cor' as string]: banco?.cor ?? 'var(--borda)' }} onClick={aoAbrir}>
      <div className="cartao-item-topo">
        <b>{cartao.nome}</b>
        <SeloPluggy origem={cartao.origem} />
      </div>
      <small>{banco?.nome ?? cartao.banco}</small>
      <div className="cartao-item-limite">
        Limite <Dinheiro centavos={cartao.limite} />
      </div>
      <small>
        fecha dia {cartao.dia_fechamento} · vence dia {cartao.dia_vencimento}
      </small>
      {cartao.finais.length > 0 ? (
        <ul className="finais">
          {cartao.finais.map((f) => (
            <li key={f.id}>
              •••• {f.final}
              {f.virtual && <span className="tag">virtual</span>}
              {f.apelido && <small> {f.apelido}</small>}
            </li>
          ))}
        </ul>
      ) : (
        <small className="vazio">Sem números cadastrados.</small>
      )}
    </button>
  )
}
