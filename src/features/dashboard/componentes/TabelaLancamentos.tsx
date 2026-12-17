import { Dinheiro } from '../../../components/Dinheiro'
import { SeloPluggy } from '../../../components/SeloPluggy'
import { dataBR } from '../../../lib/datas'
import type { Paginado } from '../../../lib/paginacao'
import { ehEntrada, ROTULO_MEIO, ROTULO_NATUREZA } from '../rotulos'
import type { Banco, Lancamento } from '../tipos'

type Props = { pagina: Paginado<Lancamento>; bancoDe: (slug: string) => Banco | undefined }

/** Os lançamentos mais recentes do mês (a lista completa vai para a tela de lançamentos). */
export function TabelaLancamentos({ pagina, bancoDe }: Props) {
  const { data: lancamentos, meta } = pagina

  return (
    <section className="card" id="lancamentos">
      <div className="card-topo">
        <h2>
          Lançamentos recentes <span className="contador">({lancamentos.length} de {meta.total})</span>
        </h2>
        <span className="tag" title="A tela de lançamentos vem numa próxima etapa">
          Ver todos: em breve
        </span>
      </div>

      {lancamentos.length === 0 ? (
        <p className="vazio">Nenhum lançamento neste mês.</p>
      ) : (
        <div className="tabela-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Descrição</th>
                <th>Banco</th>
                <th>Tipo</th>
                <th>Meio</th>
                <th>Categoria</th>
                <th className="dir">Valor</th>
              </tr>
            </thead>
            <tbody>
              {lancamentos.map((l) => (
                <tr key={l.id}>
                  <td>
                    {dataBR(l.data)}
                    {l.hora && l.hora !== '00:00' && <small> {l.hora}</small>}
                  </td>
                  <td>
                    {l.descricao}
                    {l.parcelamento && (
                      <small>
                        {' '}
                        ({l.parcelamento.parcela}/{l.parcelamento.parcelas})
                      </small>
                    )}{' '}
                    <SeloPluggy origem={l.origem} />
                  </td>
                  <td>{bancoDe(l.banco)?.nome ?? l.banco}</td>
                  <td>{ROTULO_NATUREZA[l.natureza]}</td>
                  <td>{l.cartao ? l.cartao.nome : ROTULO_MEIO[l.meio]}</td>
                  <td>{l.categoria ? `${l.categoria.icone} ${l.categoria.nome}` : 'Sem categoria'}</td>
                  <td className="dir">
                    <Dinheiro centavos={l.valor} sinal={ehEntrada(l.natureza, l.valor) ? 'entrada' : 'saida'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
