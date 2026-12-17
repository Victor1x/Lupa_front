import { Dinheiro } from '../../../components/Dinheiro'
import { dataBR, rotuloMes } from '../../../lib/datas'
import { ROTULO_SITUACAO } from '../rotulos'
import type { Banco, QuantoDevo as Dados } from '../tipos'

type Props = { dados: Dados; bancoDe: (slug: string) => Banco | undefined }

/** Faturas em aberto (calculadas ou do banco), parcelas futuras e empréstimos: tudo pronto do back. */
export function QuantoDevo({ dados, bancoDe }: Props) {
  const nome = (slug: string) => bancoDe(slug)?.nome ?? slug

  return (
    <div className="card">
      <div className="card-topo">
        <h2>Quanto devo</h2>
        <b><Dinheiro centavos={dados.total} sinal="saida" /></b>
      </div>

      {dados.aviso && <p className="aviso info">{dados.aviso}</p>}

      {dados.cartoes.map((c) => (
        <div key={c.id}>
          {c.faturas.map((f) => (
            <div key={f.competencia} className="divida">
              <div>
                <b>
                  Fatura {c.nome} · {rotuloMes(f.competencia)}
                </b>
                <small>
                  vence {dataBR(f.vencimento)} · <span className={`situacao ${f.situacao}`}>{ROTULO_SITUACAO[f.situacao]}</span>
                  {f.origem === 'banco' && <span className="selo-pluggy">do banco</span>}
                  {f.pago > 0 && (
                    <>
                      {' '}· pago <Dinheiro centavos={f.pago} />
                    </>
                  )}
                </small>
              </div>
              <Dinheiro centavos={f.restante} sinal="saida" />
            </div>
          ))}
          {c.parcelamentos.map((p) => (
            <div key={`${c.id}-${p.descricao}`} className="divida">
              <div>
                <b>{p.descricao}</b>
                <small>
                  {c.nome} · {p.parcelas_restantes}x de <Dinheiro centavos={p.valor_parcela} /> (de {p.parcelas})
                </small>
              </div>
              <Dinheiro centavos={p.restante} sinal="saida" />
            </div>
          ))}
        </div>
      ))}

      {dados.dividas.map((d) => (
        <div key={d.id} className="divida">
          <div>
            <b>{d.descricao}</b>
            <small>
              {nome(d.banco)} · {d.parcelas_restantes}x de <Dinheiro centavos={d.parcela} /> · próxima {dataBR(d.proximo_vencimento)}
            </small>
            <div className="barra fina" aria-label={`Já pago: ${d.percentual_pago}%`}>
              <div style={{ width: `${d.percentual_pago}%`, background: 'var(--pos)' }} />
            </div>
          </div>
          <Dinheiro centavos={d.restante} sinal="saida" />
        </div>
      ))}

      {dados.pagamentos_sem_fatura !== 0 && (
        <small className="contador">
          Pagamentos de fatura sem fatura ligada: <Dinheiro centavos={dados.pagamentos_sem_fatura} />
        </small>
      )}
    </div>
  )
}
