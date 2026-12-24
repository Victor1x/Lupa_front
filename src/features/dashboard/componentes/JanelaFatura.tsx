import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Dinheiro } from '../../../components/Dinheiro'
import { Modal } from '../../../components/Modal'
import { chaves } from '../../../lib/chaves'
import { dataBR } from '../../../lib/datas'
import { mensagemDe } from '../../../lib/erros'
import type { Lancamento } from '../../lancamentos/tipos'
import { buscarFatura } from '../api'
import { ehEntrada, ROTULO_SITUACAO } from '../rotulos'
import type { Banco, FaturaDoCartao } from '../tipos'

type Props = {
  cartao: { id: number; nome: string; banco: string }
  competencia: string
  /** Só as compras deste número (fatia de um número, decisão 2); `null` = a fatura inteira */
  final: number | null
  bancoDe: (slug: string) => Banco | undefined
  aoFechar: () => void
  aoAbrir: (l: Lancamento) => void
}

const MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const mesLongo = (mes: string) => `${MESES_LONGOS[Number(mes.slice(5, 7)) - 1]} de ${mes.slice(0, 4)}`
const diaMes = (data: string) => dataBR(data).slice(0, 5)

const nomeDoNumero = (n: FaturaDoCartao['por_numero'][number]) =>
  n.final === null ? 'sem número' : n.apelido ? `${n.apelido} •• ${n.final}` : `•• ${n.final}${n.virtual ? ' virtual' : ''}`

/** A fatura de um cartão com os detalhes, igual à janela de fatura do Pindaíba. Valores e situação vêm prontos do back. */
export function JanelaFatura({ cartao, competencia: inicial, final: finalInicial, bancoDe, aoFechar, aoAbrir }: Props) {
  const [competencia, setCompetencia] = useState(inicial)
  const [final, setFinal] = useState(finalInicial)
  const consulta = useQuery({
    queryKey: chaves.painel(`fatura:${cartao.id}`, { competencia, final }),
    queryFn: () => buscarFatura(cartao.id, competencia, final),
    placeholderData: keepPreviousData,
  })
  const dados = consulta.data
  const lista = dados?.competencias ?? []
  const posicao = lista.indexOf(competencia)
  const anterior = posicao > 0 ? lista[posicao - 1] : null
  const seguinte = posicao >= 0 && posicao < lista.length - 1 ? lista[posicao + 1] : null
  const filtrado = dados?.por_numero.find((n) => n.id !== null && n.id === final)

  return (
    <Modal titulo={cartao.nome} aoFechar={aoFechar} className="detalhe fatura">
      <div className="detalhe-topo" style={{ ['--cor' as string]: bancoDe(cartao.banco)?.cor ?? '#888' }}>
        <small>
          {bancoDe(cartao.banco)?.nome ?? cartao.banco}
          {dados?.cartao.final_principal && ` · •••• ${dados.cartao.final_principal}`}
        </small>
        {dados && (
          <b className="neg">
            <Dinheiro centavos={dados.resumo.gastos} />
          </b>
        )}
      </div>

      {consulta.isPending && <p className="vazio">Carregando fatura…</p>}
      {consulta.isError && (
        <p className="aviso erro" role="alert">
          {mensagemDe(consulta.error)}
        </p>
      )}

      {dados && (
        <div className={consulta.isPlaceholderData ? 'atualizando' : undefined}>
          <div className="navega-fatura">
            <button type="button" className="btn-sec" disabled={!anterior} onClick={() => anterior && setCompetencia(anterior)} aria-label="Fatura anterior">
              ‹
            </button>
            <div>
              <b>Fatura de {mesLongo(dados.competencia)}</b> <span className={`tag situacao ${dados.situacao}`}>{ROTULO_SITUACAO[dados.situacao]}</span>
              <small>
                Compras de {diaMes(dados.inicio)} a {diaMes(dados.fim)} · fecha {diaMes(dados.fechamento)} · vence {diaMes(dados.vencimento)}
              </small>
            </div>
            <button type="button" className="btn-sec" disabled={!seguinte} onClick={() => seguinte && setCompetencia(seguinte)} aria-label="Próxima fatura">
              ›
            </button>
          </div>

          <dl className="resumo-fatura">
            <div>
              <dt>Gastos nesta fatura</dt>
              <dd>
                <Dinheiro centavos={dados.resumo.gastos} />
              </dd>
            </div>
            {dados.resumo.total_banco !== null && dados.resumo.total_banco !== dados.resumo.gastos && (
              <div>
                <dt>Total segundo o banco</dt>
                <dd>
                  <Dinheiro centavos={dados.resumo.total_banco} />
                </dd>
              </div>
            )}
            {dados.resumo.pagamentos.map((p) => (
              <div key={`${p.data}-${p.valor}`} className="credito">
                <dt>Pagamento em {diaMes(p.data)}</dt>
                <dd>
                  − <Dinheiro centavos={p.valor} />
                </dd>
              </div>
            ))}
            <div className="total">
              <dt>{dados.resumo.falta_pagar > 0 ? 'Falta pagar' : 'Fatura paga'}</dt>
              <dd className={dados.resumo.falta_pagar > 0 ? 'neg' : 'pos'}>
                <Dinheiro centavos={dados.resumo.falta_pagar} />
              </dd>
            </div>
          </dl>

          {dados.por_numero.length > 1 && (
            <div className="subtotais">
              {dados.por_numero.map((n) => (
                <span key={n.id ?? 'sem'} className="tag">
                  {nomeDoNumero(n)}:{' '}
                  <b>
                    <Dinheiro centavos={n.valor} />
                  </b>
                </span>
              ))}
            </div>
          )}

          {final !== null && (
            <p className="nota">
              Só as compras de <b>{filtrado ? nomeDoNumero(filtrado) : 'este número'}</b>.{' '}
              <button type="button" className="link" onClick={() => setFinal(null)}>
                Ver todas
              </button>
            </p>
          )}

          {dados.lancamentos.length === 0 ? (
            <p className="vazio">Nenhuma compra nesta fatura.</p>
          ) : (
            <ul className="lista-dia">
              {dados.lancamentos.map((l) => (
                <li key={l.id}>
                  <button type="button" className="item-dia" onClick={() => aoAbrir(l)} title="Editar este lançamento">
                    <span className="item-dia-texto">
                      <b>
                        <span className="hora">
                          {diaMes(l.data)}
                          {l.hora ? ` ${l.hora}` : ''}
                        </span>
                        {l.descricao}
                      </b>
                      <small>
                        {l.final && <>{l.final.apelido ? `${l.final.apelido} •• ${l.final.final}` : `•• ${l.final.final}`} · </>}
                        {l.categoria?.nome ?? 'Sem categoria'}
                        {l.parcelamento && ` · parcela ${l.parcelamento.parcela}/${l.parcelamento.parcelas}`}
                      </small>
                    </span>
                    <b className={ehEntrada(l.natureza, l.valor) ? 'pos' : 'neg'}>
                      {ehEntrada(l.natureza, l.valor) ? '+ ' : ''}
                      <Dinheiro centavos={Math.abs(l.valor)} />
                    </b>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="modal-acoes">
        <button type="button" className="btn-sec" onClick={aoFechar}>
          Fechar
        </button>
      </div>
    </Modal>
  )
}
