import { useState } from 'react'
import { Dinheiro } from '../../../components/Dinheiro'
import { percentual } from '../rotulos'
import type { Banco, CartaoDoMes, NumeroDoCartao } from '../tipos'
import { JanelaNumeroCartao } from './JanelaNumeroCartao'

type Props = {
  cartoes: CartaoDoMes[]
  bancoDe: (slug: string) => Banco | undefined
  rotulo: string
  /** Clique no nome do cartão: a janela da fatura (decisão 3 da ampliação) */
  aoAbrirFatura: (cartao: CartaoDoMes) => void
}

/** Igual ao card "Cartões" do Pindaíba; os números, a ordem e as partes da fatura vêm prontos do back. */
export function CardCartoes({ cartoes, bancoDe, rotulo, aoAbrirFatura }: Props) {
  const [editando, setEditando] = useState<{ cartao: CartaoDoMes; numero: NumeroDoCartao } | null>(null)

  return (
    <div className="card">
      <div className="card-topo">
        <h2>Cartões</h2>
      </div>
      <div className="rolagem" tabIndex={0} aria-label="Lista de cartões (role para ver mais)">
        {cartoes.map((c) => (
          <div key={c.id} className="cartao" style={{ ['--cor' as string]: bancoDe(c.banco)?.cor ?? '#888' }}>
            <div className="cartao-linha">
              <button type="button" className="link" onClick={() => aoAbrirFatura(c)} title="Ver a fatura deste cartão">
                <b>{c.nome}</b>
                <small>
                  {c.final_principal && `•••• ${c.final_principal} · `}fecha dia {c.dia_fechamento} · vence dia {c.dia_vencimento}
                </small>
              </button>
              <span className="valor-fatura">
                <b>
                  <Dinheiro centavos={c.fatura} />
                </b>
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
              Limite disponível hoje: <Dinheiro centavos={c.disponivel} /> de <Dinheiro centavos={c.limite} />
            </small>
            {c.finais.length > 0 && (
              <ul className="finais-painel">
                {c.finais.map((f) => (
                  <li key={f.id}>
                    <div className="final-linha">
                      <span className="final-nome">
                        {f.apelido ? (
                          <>
                            <b>{f.apelido}</b> <small>•• {f.final}</small>
                          </>
                        ) : (
                          <>
                            •• {f.final} <small>{f.virtual ? 'virtual' : 'principal'}</small>
                          </>
                        )}
                        <button
                          type="button"
                          className="lapis"
                          title={f.apelido ? 'Mudar apelido' : 'Dar um apelido a este cartão'}
                          aria-label={`Apelidar cartão final ${f.final}`}
                          onClick={() => setEditando({ cartao: c, numero: f })}
                        >
                          ✎
                        </button>
                      </span>
                      <b>
                        <Dinheiro centavos={f.valor} />
                      </b>
                    </div>
                    <div className="barra fina-final" title={`${percentual(f.percentual_da_fatura)} da fatura`}>
                      <div style={{ width: `${f.percentual_da_fatura}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {c.aviso && <p className="aviso info">{c.aviso}</p>}
          </div>
        ))}
      </div>
      {editando && <JanelaNumeroCartao cartao={editando.cartao} numero={editando.numero} aoFechar={() => setEditando(null)} />}
    </div>
  )
}
