import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ConfirmarExclusao } from '../../components/ConfirmarExclusao'
import { Paginacao } from '../../components/Paginacao'
import { useAvisos } from '../../lib/avisos'
import { aposMudar, chaves } from '../../lib/chaves'
import { mensagemDe } from '../../lib/erros'
import { paginaDe } from '../../lib/paginacao'
import { listarBancos } from '../dashboard/api'
import { apagarDivida, atualizarDivida, criarDivida, listarDividas } from './api'
import { CardDivida } from './componentes/CardDivida'
import { FormDivida } from './componentes/FormDivida'
import type { DadosDivida, Divida, Situacao } from './tipos'
import { formVazio, type FormDivida as Form } from './validacao'

type Aberto = { tipo: 'nova' } | { tipo: 'editar'; divida: Divida }

const SITUACOES: Record<Situacao, string> = { abertas: 'Abertas', quitadas: 'Quitadas', todas: 'Todas' }
/** Decisão 1: a lista começa nas abertas. */
const SITUACAO_PADRAO: Situacao = 'abertas'

const ehSituacao = (valor: string | null): valor is Situacao => valor !== null && valor in SITUACOES

const formDe = (d: Divida): Form => ({
  banco: d.banco,
  descricao: d.descricao,
  total: d.total,
  restante: d.restante,
  parcela: d.parcela,
  parcelas_restantes: String(d.parcelas_restantes),
  dia_vencimento: String(d.dia_vencimento),
})

/** Tela de dívidas (nota 19): filtros e página na URL; criar, editar, quitar e apagar em janelas. */
export function DividasPage() {
  const [params, setParams] = useSearchParams()
  const cache = useQueryClient()
  const avisos = useAvisos()
  const [aberto, setAberto] = useState<Aberto | null>(null)
  const [excluir, setExcluir] = useState<Divida | null>(null)

  const situacaoUrl = params.get('situacao')
  const situacao: Situacao = ehSituacao(situacaoUrl) ? situacaoUrl : SITUACAO_PADRAO
  const banco = params.get('banco') ?? ''
  const filtros = { situacao, banco: banco || undefined, page: paginaDe(params) }

  const mudarFiltro = (chave: 'situacao' | 'banco', valor: string) =>
    setParams((p) => {
      const padrao = chave === 'situacao' ? SITUACAO_PADRAO : ''
      if (valor === padrao) p.delete(chave)
      else p.set(chave, valor)
      p.delete('page') // filtro novo volta para a primeira página
      return p
    })

  const lista = useQuery({ queryKey: chaves.dividas(filtros), queryFn: () => listarDividas(filtros), placeholderData: keepPreviousData })
  const bancos = useQuery({ queryKey: chaves.bancos, queryFn: listarBancos, staleTime: Infinity })
  const bancoDe = (slug: string) => bancos.data?.find((b) => b.slug === slug)

  /** D8: dívidas e painel (inclusive o "quanto devo"). */
  const recarregar = () => aposMudar(cache, 'divida')

  const salvar = async (dados: DadosDivida, mensagem: string) => {
    if (aberto?.tipo === 'editar') await atualizarDivida(aberto.divida.id, dados)
    else await criarDivida(dados)
    avisos.ok(mensagem)
    setAberto(null)
    await recarregar()
  }

  const confirmarExclusao = async () => {
    if (!excluir) return
    await apagarDivida(excluir.id)
    setExcluir(null)
    setAberto(null)
    avisos.ok('Dívida apagada.')
    await recarregar()
  }

  return (
    <main className="conteudo">
      <section className="card">
        <div className="card-topo">
          <h2>
            Dívidas {lista.data && <span className="contador">· {lista.data.meta.total}</span>}
          </h2>
          <div className="filtros">
            <select value={situacao} onChange={(e) => mudarFiltro('situacao', e.target.value)} aria-label="Situação">
              {Object.entries(SITUACOES).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
            <select value={banco} onChange={(e) => mudarFiltro('banco', e.target.value)} aria-label="Banco">
              <option value="">Todos os bancos</option>
              {bancos.data?.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.nome}
                </option>
              ))}
            </select>
            <button type="button" className="btn-primario" onClick={() => setAberto({ tipo: 'nova' })}>
              + Nova dívida
            </button>
          </div>
        </div>

        {lista.isPending && <p className="vazio">Carregando…</p>}
        {lista.isError && (
          <div className="card-erro" role="alert">
            <p>{mensagemDe(lista.error)}</p>
            <button type="button" className="btn-sec" onClick={() => lista.refetch()}>
              Tentar de novo
            </button>
          </div>
        )}
        {lista.data?.data.length === 0 && (
          <p className="vazio">{situacao === 'abertas' ? 'Nenhuma dívida em aberto. 🎉' : 'Nenhuma dívida encontrada.'}</p>
        )}

        <div className="grade-dividas">
          {lista.data?.data.map((d) => (
            <CardDivida key={d.id} divida={d} banco={bancoDe(d.banco)} aoAbrir={() => setAberto({ tipo: 'editar', divida: d })} />
          ))}
        </div>

        {lista.data && <Paginacao meta={lista.data.meta} />}
      </section>

      {aberto && !excluir && (
        <FormDivida
          key={aberto.tipo === 'editar' ? aberto.divida.id : 'nova'}
          divida={aberto.tipo === 'editar' ? aberto.divida : null}
          inicial={aberto.tipo === 'editar' ? formDe(aberto.divida) : formVazio()}
          bancos={bancos.data ?? []}
          aoSalvar={salvar}
          aoFechar={() => setAberto(null)}
          // Dívida da Pluggy volta na próxima sincronização: sem botão de apagar (decisão 4).
          aoApagar={aberto.tipo === 'editar' && aberto.divida.origem !== 'pluggy' ? () => setExcluir(aberto.divida) : undefined}
        />
      )}

      {excluir && (
        <ConfirmarExclusao
          texto={`A dívida "${excluir.descricao}" sai da lista e do "quanto devo" do painel.`}
          aoConfirmar={confirmarExclusao}
          aoFechar={() => setExcluir(null)}
        />
      )}
    </main>
  )
}
