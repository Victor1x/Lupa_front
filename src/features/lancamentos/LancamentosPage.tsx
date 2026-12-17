import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ConfirmarExclusao } from '../../components/ConfirmarExclusao'
import { Paginacao } from '../../components/Paginacao'
import { useAvisos } from '../../lib/avisos'
import { aposMudar, chaves } from '../../lib/chaves'
import { dataBR, hojeISO, mesDe, rotuloMes, ultimosMeses } from '../../lib/datas'
import { mensagemDe } from '../../lib/erros'
import { paginaDe } from '../../lib/paginacao'
import { listarBancos } from '../dashboard/api'
import {
  apagarLancamento,
  apagarParcelamento,
  atualizarLancamento,
  atualizarParcelamento,
  buscarParcelamento,
  criarLancamento,
  listarCartoes,
  listarCategorias,
  listarLancamentos,
} from './api'
import { FiltrosLancamentos } from './componentes/FiltrosLancamentos'
import { FormLancamento } from './componentes/FormLancamento'
import { TabelaLancamentos } from './componentes/TabelaLancamentos'
import type { DadosLancamento, Lancamento, Parcelamento } from './tipos'
import { formVazio, type FormLancamento as Form } from './validacao'

type Aberto =
  | { tipo: 'novo' }
  | { tipo: 'lancamento'; lancamento: Lancamento }
  | { tipo: 'parcelamento'; parcelamento: Parcelamento; daPluggy: boolean }

type Excluir = { tipo: 'lancamento'; id: number } | { tipo: 'parcelamento'; id: string; parcelas: number }

const FILTROS = ['mes', 'banco', 'natureza', 'cartao', 'categoria', 'busca'] as const

const formDoLancamento = (l: Lancamento): Form => ({
  data: l.data,
  hora: l.hora ?? '',
  descricao: l.descricao,
  valor: Math.abs(l.valor),
  estorno: l.natureza === 'gasto' && l.valor < 0,
  natureza: l.natureza,
  meio: l.meio,
  banco: l.banco,
  cartao: l.cartao?.id ?? null,
  final: l.final?.id ?? null,
  categoria: l.categoria?.slug ?? '',
  parcelas: '',
  faturaCartao: l.fatura_paga?.cartao_id ?? null,
  faturaCompetencia: l.fatura_paga?.competencia ?? '',
})

const formDoParcelamento = (p: Parcelamento): Form => ({
  ...formVazio(),
  data: p.data_compra,
  hora: p.hora ?? '',
  descricao: p.descricao,
  valor: p.valor_total,
  natureza: 'gasto',
  meio: 'cartao',
  banco: p.banco,
  cartao: p.cartao?.id ?? null,
  final: p.final?.id ?? null,
  categoria: p.categoria?.slug ?? '',
  parcelas: String(p.parcelas),
})

/** Tela de lançamentos (nota 16): filtros e página na URL; criar, editar e apagar em janelas. */
export function LancamentosPage() {
  const [params, setParams] = useSearchParams()
  const cache = useQueryClient()
  const avisos = useAvisos()
  const [aberto, setAberto] = useState<Aberto | null>(null)
  const [excluir, setExcluir] = useState<Excluir | null>(null)
  const [abrindo, setAbrindo] = useState(false)

  const mesAtual = mesDe(hojeISO())
  const meses = [...ultimosMeses(mesAtual, 12)].reverse()

  // Mês padrão: o atual; "todos" = sem filtro de mês (decisão 4).
  const valores = {
    mes: params.get('mes') ?? mesAtual,
    banco: params.get('banco') ?? '',
    natureza: params.get('natureza') ?? '',
    cartao: params.get('cartao') ?? '',
    categoria: params.get('categoria') ?? '',
    busca: params.get('busca') ?? '',
  }
  const filtros = {
    ...Object.fromEntries(FILTROS.map((f) => [f, valores[f] || undefined])),
    mes: valores.mes === 'todos' ? undefined : valores.mes,
    page: paginaDe(params),
  }

  const mudarFiltro = (chave: (typeof FILTROS)[number], valor: string) =>
    setParams((p) => {
      const padrao = chave === 'mes' ? mesAtual : ''
      if (valor === padrao) p.delete(chave)
      else p.set(chave, valor)
      p.delete('page') // filtro novo volta para a primeira página
      return p
    })

  const lista = useQuery({ queryKey: chaves.lancamentos(filtros), queryFn: () => listarLancamentos(filtros), placeholderData: keepPreviousData })
  const bancos = useQuery({ queryKey: chaves.bancos, queryFn: listarBancos, staleTime: Infinity })
  const cartoes = useQuery({ queryKey: chaves.cartoes, queryFn: listarCartoes })
  const categorias = useQuery({ queryKey: chaves.categorias, queryFn: listarCategorias, staleTime: Infinity })
  const bancoDe = (slug: string) => bancos.data?.find((b) => b.slug === slug)

  const depoisDeMudar = async (texto: string) => {
    setAberto(null)
    setExcluir(null)
    avisos.ok(texto)
    await aposMudar(cache, 'lancamento')
  }

  /** Parcela sempre abre a compra inteira (L9, decisão 5). */
  const abrir = async (l: Lancamento) => {
    if (!l.parcelamento) {
      setAberto({ tipo: 'lancamento', lancamento: l })
      return
    }
    setAbrindo(true)
    try {
      const parcelamento = await cache.fetchQuery({ queryKey: chaves.parcelamento(l.parcelamento.id), queryFn: () => buscarParcelamento(l.parcelamento!.id) })
      setAberto({ tipo: 'parcelamento', parcelamento, daPluggy: l.origem === 'pluggy' })
    } catch (erro) {
      avisos.erro(mensagemDe(erro))
    } finally {
      setAbrindo(false)
    }
  }

  const salvar = async (dados: DadosLancamento) => {
    if (!aberto) return
    if (aberto.tipo === 'novo') {
      await criarLancamento(dados)
      await depoisDeMudar(dados.parcelas ? `Compra em ${dados.parcelas}x criada.` : 'Lançamento criado.')
    } else if (aberto.tipo === 'lancamento') {
      await atualizarLancamento(aberto.lancamento.id, dados)
      await depoisDeMudar('Lançamento salvo.')
    } else {
      await atualizarParcelamento(aberto.parcelamento.id, dados)
      await depoisDeMudar('Compra parcelada salva.')
    }
  }

  const confirmarExclusao = async () => {
    if (!excluir) return
    if (excluir.tipo === 'lancamento') await apagarLancamento(excluir.id)
    else await apagarParcelamento(excluir.id)
    await depoisDeMudar(excluir.tipo === 'lancamento' ? 'Lançamento apagado.' : 'Compra parcelada apagada.')
  }

  const ehPluggy = aberto?.tipo === 'lancamento' ? aberto.lancamento.origem === 'pluggy' : aberto?.tipo === 'parcelamento' ? aberto.daPluggy : false

  return (
    <main className="conteudo">
      <section className="card">
        <div className="card-topo">
          <h2>
            Lançamentos{' '}
            {lista.data && (
              <span className="contador">
                ({lista.data.meta.total}
                {valores.mes !== 'todos' ? ` em ${rotuloMes(valores.mes)}` : ''})
              </span>
            )}
          </h2>
          <button type="button" className="btn-primario" onClick={() => setAberto({ tipo: 'novo' })}>
            + Novo lançamento
          </button>
        </div>

        <FiltrosLancamentos
          valores={valores}
          meses={meses.includes(valores.mes) || valores.mes === 'todos' ? meses : [valores.mes, ...meses]}
          bancos={bancos.data ?? []}
          cartoes={cartoes.data ?? []}
          categorias={categorias.data ?? []}
          aoMudar={mudarFiltro}
        />

        {lista.isPending && <p className="vazio">Carregando…</p>}
        {lista.isError && (
          <div className="card-erro" role="alert">
            <p>{mensagemDe(lista.error)}</p>
            <button type="button" className="btn-sec" onClick={() => lista.refetch()}>
              Tentar de novo
            </button>
          </div>
        )}
        {lista.data && (
          <div className={lista.isPlaceholderData || abrindo ? 'atualizando' : undefined}>
            <TabelaLancamentos lancamentos={lista.data.data} bancoDe={bancoDe} aoAbrir={abrir} />
            <Paginacao meta={lista.data.meta} />
          </div>
        )}
      </section>

      {aberto && !excluir && (
        <FormLancamento
          key={aberto.tipo === 'novo' ? 'novo' : aberto.tipo === 'lancamento' ? `l${aberto.lancamento.id}` : `p${aberto.parcelamento.id}`}
          titulo={aberto.tipo === 'novo' ? 'Novo lançamento' : aberto.tipo === 'lancamento' ? 'Editar lançamento' : `Compra parcelada em ${aberto.parcelamento.parcelas}x`}
          modo={aberto.tipo}
          inicial={aberto.tipo === 'novo' ? formVazio() : aberto.tipo === 'lancamento' ? formDoLancamento(aberto.lancamento) : formDoParcelamento(aberto.parcelamento)}
          daPluggy={ehPluggy}
          aoSalvar={salvar}
          aoFechar={() => setAberto(null)}
          aoApagar={
            aberto.tipo === 'novo'
              ? undefined
              : () =>
                  setExcluir(
                    aberto.tipo === 'lancamento'
                      ? { tipo: 'lancamento', id: aberto.lancamento.id }
                      : { tipo: 'parcelamento', id: aberto.parcelamento.id, parcelas: aberto.parcelamento.parcelas },
                  )
          }
          detalhe={
            aberto.tipo === 'parcelamento' && (
              <details className="parcelas">
                <summary>Ver as {aberto.parcelamento.parcelas} parcelas</summary>
                <ul>
                  {aberto.parcelamento.itens.map((p) => (
                    <li key={p.id}>
                      {p.parcela}ª · {dataBR(p.data)} · fatura de {rotuloMes(p.competencia)}
                    </li>
                  ))}
                </ul>
                <small className="form-dica">Mudar valor, parcelas, data ou cartão refaz todas as parcelas.</small>
              </details>
            )
          }
        />
      )}

      {excluir && (
        <ConfirmarExclusao
          texto={
            excluir.tipo === 'lancamento'
              ? 'Este lançamento sai da lista e do painel.'
              : `As ${excluir.parcelas} parcelas desta compra saem da lista, do painel e do "quanto devo".`
          }
          aoConfirmar={confirmarExclusao}
          aoFechar={() => setExcluir(null)}
        />
      )}
    </main>
  )
}
