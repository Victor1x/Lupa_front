import { Dinheiro } from '../../../components/Dinheiro'
import { somar } from '../../../lib/dinheiro'
import { ROTULO_TIPO_CONTA } from '../calculos'
import type { Banco, Conta, TipoConta } from '../tipos'

const CORES: Record<TipoConta, string> = { corrente: 'var(--es-salario)', poupanca: 'var(--es-fixa)' }

export function SaldoPorTipo({ contas, bancos }: { contas: Conta[]; bancos: Banco[] }) {
  const total = somar(contas, (c) => c.saldo)
  const tipos = (Object.keys(ROTULO_TIPO_CONTA) as TipoConta[])
    .map((tipo) => ({ tipo, valor: somar(contas.filter((c) => c.tipo === tipo), (c) => c.saldo) }))
    .filter((t) => t.valor > 0)

  return (
    <div className="card">
      <div className="card-topo">
        <h2>Saldo por tipo</h2>
      </div>
      <div className="tipos">
        {tipos.map((t) => (
          <div key={t.tipo} className="tipo-linha">
            <span className="quad" style={{ background: CORES[t.tipo] }} />
            <span>{ROTULO_TIPO_CONTA[t.tipo]}</span>
            <small>{total ? ((t.valor / total) * 100).toFixed(1).replace('.', ',') : '0'}%</small>
            <b><Dinheiro centavos={t.valor} /></b>
          </div>
        ))}
      </div>
      <h3>Por banco</h3>
      {bancos.map((b) => (
        <div key={b.id} className="tipo-linha">
          <span className="quad" style={{ background: b.cor }} />
          <span>{b.nome}</span>
          <small />
          <b><Dinheiro centavos={somar(contas.filter((c) => c.banco === b.id), (c) => c.saldo)} /></b>
        </div>
      ))}
    </div>
  )
}
