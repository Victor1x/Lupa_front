import { useState } from 'react'
import { Dinheiro } from '../../../components/Dinheiro'
import { Modal } from '../../../components/Modal'
import { dataBR, mesDe, rotuloMes } from '../../../lib/datas'
import { entra, mesDoLancamento, ROTULO_MEIO, ROTULO_TIPO } from '../calculos'
import type { Banco, Cartao, Lancamento, TipoLancamento } from '../tipos'

type Props = { lancamentos: Lancamento[]; mes: string; bancos: Banco[]; cartoes: Cartao[] }

export function TabelaLancamentos({ lancamentos, mes, bancos, cartoes }: Props) {
  const [tipo, setTipo] = useState<TipoLancamento | 'todos'>('todos')
  const [crescente, setCrescente] = useState(false)
  const [aberto, setAberto] = useState<Lancamento | null>(null)

  const banco = (id: string) => bancos.find((b) => b.id === id)
  const momento = (l: Lancamento) => `${l.data} ${l.hora ?? '00:00'}`

  const linhas = lancamentos
    .filter((l) => mesDoLancamento(l) === mes && (tipo === 'todos' || l.tipo === tipo))
    .sort((a, b) => (crescente ? momento(a).localeCompare(momento(b)) : momento(b).localeCompare(momento(a))))

  return (
    <section className="card" id="lancamentos">
      <div className="card-topo">
        <h2>
          Lançamentos <span className="contador">({linhas.length})</span>
        </h2>
        <div className="filtros">
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoLancamento | 'todos')} aria-label="Filtrar por tipo">
            <option value="todos">Todos os tipos</option>
            <option value="gasto">Gastos</option>
            <option value="transferencia">Transferências</option>
            <option value="receita">Receitas</option>
          </select>
        </div>
      </div>

      <div className="tabela-wrap rolagem-tabela" tabIndex={0} aria-label="Lançamentos (role para ver mais)">
        <table>
          <thead>
            <tr>
              <th aria-sort={crescente ? 'ascending' : 'descending'}>
                <button type="button" className="link ordenar" title="Inverter a ordem" onClick={() => setCrescente(!crescente)}>
                  Data {crescente ? '↑' : '↓'}
                </button>
              </th>
              <th>Descrição</th>
              <th>Banco</th>
              <th>Tipo</th>
              <th>Meio</th>
              <th>Categoria</th>
              <th className="dir">Valor</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => (
              <tr
                key={l.id}
                className="clicavel"
                tabIndex={0}
                title="Ver detalhes"
                onClick={() => setAberto(l)}
                onKeyDown={(e) => e.key === 'Enter' && setAberto(l)}
              >
                <td>
                  {dataBR(l.data)}
                  {l.hora && <small>{l.hora}</small>}
                </td>
                <td>
                  {l.descricao}
                  {l.mesFatura && l.mesFatura !== mesDe(l.data) && (
                    <small className="tag-fatura" title="Gasto no cartão conta no mês em que a fatura fecha">
                      fatura de {rotuloMes(l.mesFatura).split('/')[0]}
                    </small>
                  )}
                </td>
                <td>
                  <span className="chip" style={{ ['--cor' as string]: banco(l.banco)?.cor }}>{banco(l.banco)?.nome}</span>
                </td>
                <td>{ROTULO_TIPO[l.tipo]}</td>
                <td>{ROTULO_MEIO[l.meio]}</td>
                <td>{l.categoria}</td>
                <td className="dir">
                  <Dinheiro centavos={l.valor} sinal={entra(l) ? 'entrada' : 'saida'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {linhas.length === 0 && <p className="vazio">Nenhum lançamento encontrado.</p>}
      </div>

      {aberto && (
        <Modal titulo={aberto.descricao} aoFechar={() => setAberto(null)} className="detalhe">
          <div className="detalhe-topo">
            <span className="chip" style={{ ['--cor' as string]: banco(aberto.banco)?.cor }}>{banco(aberto.banco)?.nome}</span>
            <b><Dinheiro centavos={aberto.valor} sinal={entra(aberto) ? 'entrada' : 'saida'} /></b>
          </div>
          <dl className="detalhes">
            <div><dt>Data</dt><dd>{dataBR(aberto.data)}{aberto.hora ? ` às ${aberto.hora}` : ''}</dd></div>
            <div><dt>Tipo</dt><dd>{ROTULO_TIPO[aberto.tipo]}{aberto.propria ? ' (entre minhas contas)' : ''}</dd></div>
            <div><dt>Meio</dt><dd>{ROTULO_MEIO[aberto.meio]}</dd></div>
            {aberto.cartaoId && (
              <div><dt>Cartão</dt><dd>{cartoes.find((c) => c.id === aberto.cartaoId)?.nome}</dd></div>
            )}
            {aberto.mesFatura && (
              <div><dt>Fatura</dt><dd>{rotuloMes(aberto.mesFatura)}</dd></div>
            )}
            <div><dt>Categoria</dt><dd>{aberto.categoria}</dd></div>
            <div><dt>Origem</dt><dd>Dado de exemplo</dd></div>
          </dl>
          <div className="modal-acoes">
            <button type="button" className="btn-sec" onClick={() => setAberto(null)}>
              Fechar
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
