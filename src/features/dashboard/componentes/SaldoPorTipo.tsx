import { Dinheiro } from '../../../components/Dinheiro'
import { percentual, ROTULO_TIPO_CONTA } from '../rotulos'
import type { Banco, Saldos, TipoConta } from '../tipos'

const CORES: Record<TipoConta, string> = { corrente: 'var(--es-salario)', poupanca: 'var(--es-fixa)' }

type Props = { saldos: Saldos; bancoDe: (slug: string) => Banco | undefined }

export function SaldoPorTipo({ saldos, bancoDe }: Props) {
  return (
    <div className="card">
      <div className="card-topo">
        <h2>Saldo por tipo</h2>
      </div>
      <div className="tipos">
        {saldos.por_tipo.map((t) => (
          <div key={t.tipo} className="tipo-linha">
            <span className="quad" style={{ background: CORES[t.tipo] }} />
            <span>{ROTULO_TIPO_CONTA[t.tipo]}</span>
            <small>{percentual(t.percentual)}</small>
            <b><Dinheiro centavos={t.valor} /></b>
          </div>
        ))}
      </div>
      <h3>Por banco</h3>
      {saldos.por_banco.map((b) => (
        <div key={b.banco} className="tipo-linha">
          <span className="quad" style={{ background: bancoDe(b.banco)?.cor ?? 'var(--borda)' }} />
          <span>{bancoDe(b.banco)?.nome ?? b.banco}</span>
          <small />
          <b><Dinheiro centavos={b.saldo} /></b>
        </div>
      ))}
    </div>
  )
}
