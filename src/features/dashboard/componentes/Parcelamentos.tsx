import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Dinheiro } from '../../../components/Dinheiro'
import { chaves } from '../../../lib/chaves'
import { dataBR, rotuloMes } from '../../../lib/datas'
import { mensagemDe } from '../../../lib/erros'
import { buscarParcelamentos } from '../api'
import { nomeDoCartao, SITUACAO_PARCELA } from '../rotulos'
import type { Banco, CompraParcelada } from '../tipos'
import { HistoricoParcelas } from './HistoricoParcelas'

type Props = {
  /** Banco escolhido no painel (undefined = todos) */
  banco?: string
  bancoDe: (slug: string) => Banco | undefined
  /** Só consulta depois que a lista de bancos chegou (como os outros cards) */
  pronto: boolean
}

/**
 * Card "Parcelamentos" (nota 24, igual ao do Pindaíba): três números no topo e a lista em acordeão.
 * Tudo vem pronto do back (`/v1/painel/parcelamentos`); o front só mostra.
 */
export function Parcelamentos({ banco, bancoDe, pronto }: Props) {
  const [aberto, setAberto] = useState(false)
  const [mes, setMes] = useState('') // '' = em andamento; 'AAAA-MM' = só as com parcela nessa fatura
  const [historico, setHistorico] = useState<CompraParcelada | null>(null)

  const emAndamento = useQuery({
    queryKey: chaves.painel('parcelamentos', { banco }),
    queryFn: () => buscarParcelamentos({ banco }),
    enabled: pronto,
  })
  const doMes = useQuery({
    queryKey: chaves.painel('parcelamentos', { banco, mes }),
    queryFn: () => buscarParcelamentos({ banco, mes }),
    enabled: pronto && mes !== '',
  })
  const atual = mes ? doMes : emAndamento
  const dados = atual.data

  // Meses do seletor: os que ainda têm parcela (lista só para escolher; as somas vêm do back).
  const meses = [...new Set((emAndamento.data?.compras ?? []).flatMap((c) => c.historico.map((h) => h.mes_fatura)))]
    .filter((m) => !emAndamento.data || m >= emAndamento.data.totais.mes)
    .sort()

  const rotuloDoMes = (m: string, padrao: string) => (mes ? `Parcelas de ${rotuloMes(m)}` : padrao)

  return (
    <section className="card parcelamentos">
      <div className="acordeao-topo" onClick={() => setAberto((a) => !a)}>
        <h2>Parcelamentos</h2>
        <div className="acordeao-numeros">
          {dados ? (
            <>
              <div title={`Parcelas na fatura de ${rotuloMes(dados.totais.mes)}`}>
                <small>{rotuloDoMes(dados.totais.mes, 'Parcelas deste mês')}</small>
                <b>
                  <Dinheiro centavos={dados.totais.parcelas_do_mes} />
                </b>
              </div>
              <div title={`Parcelas na fatura de ${rotuloMes(dados.totais.proximo_mes)}`}>
                <small>{rotuloDoMes(dados.totais.proximo_mes, 'Próxima fatura')}</small>
                <b>
                  <Dinheiro centavos={dados.totais.parcelas_do_proximo} />
                </b>
              </div>
              <div>
                <small>Falta pagar</small>
                <b className="neg">
                  <Dinheiro centavos={dados.totais.falta_pagar} />
                </b>
              </div>
            </>
          ) : (
            <small>{atual.isError ? 'Não foi possível carregar.' : 'Carregando…'}</small>
          )}
        </div>
        <button
          type="button"
          className={`btn-expandir ${aberto ? 'aberto' : ''}`}
          aria-expanded={aberto}
          aria-label={aberto ? 'Recolher parcelamentos' : 'Ver parcelamentos'}
          onClick={(e) => {
            e.stopPropagation()
            setAberto((a) => !a)
          }}
        >
          ▾
        </button>
      </div>

      {aberto && (
        <div className="acordeao-corpo">
          <div className="acordeao-filtro">
            <span className="contador">
              {dados && (mes ? `${dados.compras.length} com parcela em ${rotuloMes(mes)}` : `${dados.compras.length} em andamento`)}
            </span>
            <select value={mes} onChange={(e) => setMes(e.target.value)} aria-label="Ver parcelas de um mês">
              <option value="">Todas em andamento</option>
              {meses.map((m) => (
                <option key={m} value={m}>
                  {rotuloMes(m)}
                </option>
              ))}
            </select>
          </div>

          {atual.isError && (
            <div className="card-erro" role="alert">
              <p>{mensagemDe(atual.error)}</p>
              <button type="button" className="btn-sec" onClick={() => atual.refetch()}>
                Tentar de novo
              </button>
            </div>
          )}
          {atual.isPending && !atual.isError && <p className="vazio">Carregando…</p>}
          {dados && dados.compras.length === 0 && (
            <p className="vazio">{mes ? `Nenhuma parcela na fatura de ${rotuloMes(mes)}.` : 'Nenhuma compra parcelada em andamento.'}</p>
          )}

          {dados && dados.compras.length > 0 && (
            <div className="tabela-wrap rolagem-tabela">
              <table>
                <thead>
                  <tr>
                    <th>Compra</th>
                    <th>Cartão</th>
                    <th>Parcelas</th>
                    {mes && <th>Em {rotuloMes(mes)}</th>}
                    <th className="num">Parcela</th>
                    <th className="num">Falta</th>
                    <th>Próxima</th>
                    <th>Termina</th>
                  </tr>
                </thead>
                <tbody>
                  {dados.compras.map((c) => {
                    const cor = bancoDe(c.banco)?.cor
                    return (
                      <tr
                        key={c.id}
                        className="clicavel"
                        tabIndex={0}
                        title="Ver o histórico das parcelas"
                        onClick={() => setHistorico(c)}
                        onKeyDown={(e) => e.key === 'Enter' && setHistorico(c)}
                      >
                        <td>
                          {c.descricao}
                          <small>
                            {c.categoria ?? 'Sem categoria'} · comprado em {dataBR(c.data_compra)}
                          </small>
                        </td>
                        <td>
                          <span className="cartao-cor" style={{ background: cor }} />
                          {nomeDoCartao(c)}
                        </td>
                        <td>
                          <div className="parcelas-progresso" style={{ ['--cor' as string]: cor }}>
                            <span>
                              {c.pagas}/{c.total_parcelas}
                            </span>
                            <div className="barra fina">
                              <div
                                style={{
                                  width: `${(c.pagas / c.total_parcelas) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        {mes && (
                          <td>
                            {c.parcela_no_mes && (
                              <>
                                <b>
                                  {c.parcela_no_mes.numero}/{c.total_parcelas}
                                </b>
                                {c.parcela_no_mes.situacao !== 'lancada' && (
                                  <small className="tag-fatura" title={SITUACAO_PARCELA[c.parcela_no_mes.situacao].dica}>
                                    {SITUACAO_PARCELA[c.parcela_no_mes.situacao].rotulo}
                                  </small>
                                )}
                                {c.parcela_no_mes.numero === c.total_parcelas && <small>última parcela</small>}
                              </>
                            )}
                          </td>
                        )}
                        <td className="num">
                          <Dinheiro centavos={c.valor_parcela} />
                        </td>
                        <td className="num">
                          {c.restantes > 0 ? (
                            <span className="falta-linha">
                              <b>
                                <Dinheiro centavos={c.valor_restante} />
                              </b>
                              <small>{c.restantes}x</small>
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>
                          {c.proxima_data ? dataBR(c.proxima_data) : '—'}
                          {c.proxima_prevista && (
                            <small className="tag-fatura" title="O banco só manda a parcela quando ela entra na fatura; a data é calculada">
                              prevista
                            </small>
                          )}
                        </td>
                        <td>
                          {rotuloMes(c.ultima_data.slice(0, 7))}
                          {c.parcelas_previstas > 0 && <small>{c.parcelas_previstas} prevista(s)</small>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {historico && <HistoricoParcelas compra={historico} bancoDe={bancoDe} aoFechar={() => setHistorico(null)} />}
    </section>
  )
}
