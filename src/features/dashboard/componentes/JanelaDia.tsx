import { useQuery } from '@tanstack/react-query'
import { Dinheiro } from '../../../components/Dinheiro'
import { Modal } from '../../../components/Modal'
import { chaves } from '../../../lib/chaves'
import { dataBR } from '../../../lib/datas'
import { mensagemDe } from '../../../lib/erros'
import type { Lancamento } from '../../lancamentos/tipos'
import { buscarGastosDoDia, type FiltrosPainel } from '../api'
import { ehEntrada, FILTROS_GRAFICO, ROTULO_MEIO, ROTULO_NATUREZA } from '../rotulos'
import type { Banco, FiltroGrafico } from '../tipos'

type Props = {
  dia: string
  filtros: FiltrosPainel
  filtro: FiltroGrafico
  bancoDe: (slug: string) => Banco | undefined
  aoFechar: () => void
  aoAbrir: (l: Lancamento) => void
}

/** O que saiu (ou entrou) num dia do gráfico dia a dia, igual à janela do dia do Pindaíba. Tudo vem pronto do back. */
export function JanelaDia({ dia, filtros, filtro, bancoDe, aoFechar, aoAbrir }: Props) {
  const atual = FILTROS_GRAFICO[filtro]
  const consulta = useQuery({ queryKey: chaves.painel(`gastos-do-dia:${filtro}:${dia}`, filtros), queryFn: () => buscarGastosDoDia(filtros, filtro, dia) })
  const semana = new Date(`${dia}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long' })
  const dados = consulta.data

  return (
    <Modal titulo={dataBR(dia)} aoFechar={aoFechar} className="detalhe">
      <div className="detalhe-topo">
        <small>
          {semana} · {atual.rotulo}
        </small>
        {dados && (
          <b className={atual.entrada ? 'pos' : 'neg'}>
            <Dinheiro centavos={dados.total} />
          </b>
        )}
      </div>
      {consulta.isPending && <p className="vazio">Carregando…</p>}
      {consulta.isError && (
        <p className="aviso erro" role="alert">
          {mensagemDe(consulta.error)}
        </p>
      )}
      {dados && dados.subtotais.length > 1 && (
        <div className="subtotais">
          {dados.subtotais.map((s) => (
            <span key={s.grupo} className="tag">
              {s.grupo}:{' '}
              <b>
                <Dinheiro centavos={s.valor} />
              </b>
            </span>
          ))}
        </div>
      )}
      {dados && dados.lancamentos.length === 0 && (
        <p className="vazio">
          {atual.entrada ? 'Nada entrou' : 'Nada saiu'} neste dia em “{atual.rotulo}”.
        </p>
      )}
      {dados && dados.lancamentos.length > 0 && (
        <ul className="lista-dia">
          {dados.lancamentos.map((l) => (
            <li key={l.id}>
              <button type="button" className="item-dia" onClick={() => aoAbrir(l)} title="Editar este lançamento">
                <span className="item-dia-texto">
                  <b>
                    {l.hora && <span className="hora">{l.hora}</span>}
                    {l.descricao}
                  </b>
                  <small>
                    <span className="chip" style={{ ['--cor' as string]: bancoDe(l.banco)?.cor ?? '#888' }}>
                      {bancoDe(l.banco)?.nome ?? l.banco}
                    </span>{' '}
                    {l.natureza === 'gasto'
                      ? l.cartao
                        ? `Cartão ${l.cartao.nome}${l.final ? ` •• ${l.final.final}` : ''}`
                        : ROTULO_MEIO[l.meio]
                      : ROTULO_NATUREZA[l.natureza]}
                    {l.categoria && ` · ${l.categoria.nome}`}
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
      <div className="modal-acoes">
        <button type="button" className="btn-sec" onClick={aoFechar}>
          Fechar
        </button>
      </div>
    </Modal>
  )
}
