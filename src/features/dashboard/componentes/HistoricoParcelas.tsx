import { useNavigate } from 'react-router'
import { Dinheiro } from '../../../components/Dinheiro'
import { Modal } from '../../../components/Modal'
import { dataBR, rotuloMes } from '../../../lib/datas'
import { nomeDoCartao, SITUACAO_PARCELA } from '../rotulos'
import type { Banco, CompraParcelada } from '../tipos'

type Props = {
  compra: CompraParcelada
  bancoDe: (slug: string) => Banco | undefined
  aoFechar: () => void
}

/** Histórico de uma compra parcelada: todas as parcelas, da primeira à última (como no Pindaíba). */
export function HistoricoParcelas({ compra, bancoDe, aoFechar }: Props) {
  const navigate = useNavigate()
  const banco = bancoDe(compra.banco)
  const primeira = compra.historico[0]
  const jaCaiu = compra.valor_total - compra.valor_restante
  const calculadas = compra.historico.some((h) => h.situacao === 'prevista' || h.situacao === 'sem_dado')

  // Decisão 3: a parcela que existe no Lupa abre a tela de lançamentos no mês da fatura dela.
  const abrirLancamentos = (mesFatura: string) =>
    navigate(`/lancamentos?${new URLSearchParams({ mes: mesFatura, cartao: String(compra.cartao.id) }).toString()}`)

  return (
    <Modal titulo={compra.descricao} aoFechar={aoFechar} className="historico-modal">
      <div className="historico" style={{ borderTopColor: banco?.cor }}>
        <div className="historico-topo">
          <small>
            {banco?.nome ?? compra.banco} · {nomeDoCartao(compra)} · {compra.categoria ?? 'Sem categoria'}
          </small>
          <b>
            {compra.total_parcelas}x <Dinheiro centavos={compra.valor_parcela} />
          </b>
        </div>

        <dl className="resumo-parcelas">
          <div>
            <dt>Começou / termina</dt>
            <dd>
              {dataBR(primeira.data)} → {dataBR(compra.ultima_data)}
            </dd>
          </div>
          <div>
            <dt>Valor total</dt>
            <dd>
              <Dinheiro centavos={compra.valor_total} />
            </dd>
          </div>
          <div>
            <dt>
              Já caiu ({compra.pagas} de {compra.total_parcelas})
            </dt>
            <dd>
              <Dinheiro centavos={jaCaiu} />
            </dd>
          </div>
          <div>
            <dt>{compra.quitado ? 'Quitado' : `Falta (${compra.restantes}x)`}</dt>
            <dd className={compra.quitado ? 'pos' : 'neg'}>
              <Dinheiro centavos={compra.valor_restante} />
            </dd>
          </div>
        </dl>
        <div className="barra" style={{ ['--cor' as string]: banco?.cor }}>
          <div
            style={{
              width: `${(compra.pagas / compra.total_parcelas) * 100}%`,
            }}
          />
        </div>

        <ol className="historico-parcelas">
          {compra.historico.map((h) => {
            const situacao = SITUACAO_PARCELA[h.situacao]
            const conteudo = (
              <>
                <span className="num">
                  {h.numero}/{compra.total_parcelas}
                </span>
                <span className="hist-texto">
                  <b>{dataBR(h.data)}</b>
                  <small>fatura de {rotuloMes(h.mes_fatura)}</small>
                </span>
                <span className={`situacao-parcela ${h.situacao}`} title={situacao.dica}>
                  {situacao.rotulo}
                </span>
                <b className="valor">
                  <Dinheiro centavos={h.valor} />
                </b>
              </>
            )
            return (
              <li key={h.numero} className={h.situacao}>
                {h.lancamento !== null ? (
                  <button type="button" className="item-historico" onClick={() => abrirLancamentos(h.mes_fatura)} title="Ver na tela de lançamentos">
                    {conteudo}
                  </button>
                ) : (
                  <div className="item-historico">{conteudo}</div>
                )}
              </li>
            )
          })}
        </ol>

        {calculadas && (
          <p className="nota-historico">
            “prevista” e “sem dado” são calculadas: o banco ainda não mandou (ou não enviou) essas parcelas. Quando chegarem na sincronização, os valores reais
            entram no lugar.
          </p>
        )}

        <div className="modal-acoes">
          <button type="button" className="btn-sec" onClick={aoFechar}>
            Fechar
          </button>
        </div>
      </div>
    </Modal>
  )
}
