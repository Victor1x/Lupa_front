import { Dinheiro } from '../../../components/Dinheiro'
import { SeloPluggy } from '../../../components/SeloPluggy'
import { dataBR } from '../../../lib/datas'
import type { Banco } from '../../dashboard/tipos'
import { ehEntrada, ROTULO_MEIO, ROTULO_NATUREZA } from '../../dashboard/rotulos'
import type { Lancamento } from '../tipos'

type Props = { lancamentos: Lancamento[]; bancoDe: (slug: string) => Banco | undefined; aoAbrir: (l: Lancamento) => void }

export function TabelaLancamentos({ lancamentos, bancoDe, aoAbrir }: Props) {
  if (lancamentos.length === 0) return <p className="vazio">Nenhum lançamento com estes filtros.</p>

  return (
    <div className="tabela-wrap">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Descrição</th>
            <th>Banco</th>
            <th>Natureza</th>
            <th>Meio</th>
            <th>Categoria</th>
            <th className="dir">Valor</th>
          </tr>
        </thead>
        <tbody>
          {lancamentos.map((l) => (
            <tr
              key={l.id}
              className="clicavel"
              tabIndex={0}
              onClick={() => aoAbrir(l)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  aoAbrir(l)
                }
              }}
            >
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
              <td>
                {l.cartao ? l.cartao.nome : ROTULO_MEIO[l.meio]}
                {l.final && <small> •••• {l.final.final}</small>}
              </td>
              <td>{l.categoria ? `${l.categoria.icone} ${l.categoria.nome}` : '—'}</td>
              <td className="dir">
                <Dinheiro centavos={l.valor} sinal={ehEntrada(l.natureza, l.valor) ? 'entrada' : 'saida'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
