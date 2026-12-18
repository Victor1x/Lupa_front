import { Dinheiro } from '../../../components/Dinheiro'
import { SeloPluggy } from '../../../components/SeloPluggy'
import { dataBR } from '../../../lib/datas'
import type { Banco } from '../../dashboard/tipos'
import { percentual } from '../../dashboard/rotulos'
import type { Divida } from '../tipos'

type Props = { divida: Divida; banco: Banco | undefined; aoAbrir: () => void }

/** Um card por dívida: tudo o que aparece vem pronto do back (D6). */
export function CardDivida({ divida, banco, aoAbrir }: Props) {
  return (
    <button type="button" className="divida-card" style={{ ['--cor' as string]: banco?.cor ?? 'var(--barra)' }} onClick={aoAbrir}>
      <div className="divida-topo">
        <b>{divida.descricao}</b>
        <span>
          {divida.quitada && <span className="selo-quitada">Quitada</span>} <SeloPluggy origem={divida.origem} />
        </span>
      </div>
      <small>{banco?.nome ?? divida.banco}</small>

      <div className="barra" aria-label={`${percentual(divida.percentual_pago)} pago`}>
        <div style={{ width: `${Math.min(100, Math.max(0, divida.percentual_pago))}%` }} />
      </div>
      <div className="divida-linha">
        <span>
          <Dinheiro centavos={divida.restante} /> de <Dinheiro centavos={divida.total} />
        </span>
        <span>{percentual(divida.percentual_pago)} pago</span>
      </div>

      {!divida.quitada && (
        <div className="divida-linha secundaria">
          <span>
            {divida.parcelas_restantes} {divida.parcelas_restantes === 1 ? 'parcela' : 'parcelas'} de <Dinheiro centavos={divida.parcela} />
          </span>
          <span>vence em {dataBR(divida.proximo_vencimento)}</span>
        </div>
      )}
    </button>
  )
}
