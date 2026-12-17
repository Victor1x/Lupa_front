import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ConfirmarExclusao } from '../../components/ConfirmarExclusao'
import { useAvisos } from '../../lib/avisos'
import { aposMudar, chaves } from '../../lib/chaves'
import { mensagemDe } from '../../lib/erros'
import { listarBancos } from '../dashboard/api'
import { apagarCartao, apagarFinal, atualizarCartao, atualizarFinal, criarCartao, criarFinal, listarCartoes } from './api'
import { CardCartao } from './componentes/CardCartao'
import { FormCartao } from './componentes/FormCartao'
import type { Cartao, DadosCartao } from './tipos'
import { formVazio, type FormCartao as Form } from './validacao'

type Aberto = { tipo: 'novo' } | { tipo: 'editar'; id: number }

const formDoCartao = (c: Cartao): Form => ({
  nome: c.nome,
  banco: c.banco,
  limite: c.limite,
  fechamento: String(c.dia_fechamento),
  vencimento: String(c.dia_vencimento),
  finais: [],
})

/** Tela de cartões e números (nota 17). */
export function CartoesPage() {
  const cache = useQueryClient()
  const avisos = useAvisos()
  const [aberto, setAberto] = useState<Aberto | null>(null)
  const [excluir, setExcluir] = useState<Cartao | null>(null)

  const cartoes = useQuery({ queryKey: chaves.cartoes, queryFn: listarCartoes })
  const bancos = useQuery({ queryKey: chaves.bancos, queryFn: listarBancos, staleTime: Infinity })
  const bancoDe = (slug: string) => bancos.data?.find((b) => b.slug === slug)

  // O cartão aberto sai sempre da lista: depois de mudar um número, a janela mostra o dado novo.
  const emEdicao = aberto?.tipo === 'editar' ? cartoes.data?.find((c) => c.id === aberto.id) : undefined

  /** C9: cartões, lançamentos e painel. */
  const recarregar = () => aposMudar(cache, 'cartao')

  const salvar = async (dados: DadosCartao) => {
    if (aberto?.tipo === 'editar') {
      await atualizarCartao(aberto.id, dados)
      avisos.ok('Cartão salvo.')
    } else {
      await criarCartao(dados)
      avisos.ok('Cartão criado.')
    }
    setAberto(null)
    await recarregar()
  }

  const confirmarExclusao = async () => {
    if (!excluir) return
    await apagarCartao(excluir.id)
    setExcluir(null)
    setAberto(null)
    avisos.ok('Cartão apagado.')
    await recarregar()
  }

  return (
    <main className="conteudo">
      <section className="card">
        <div className="card-topo">
          <h2>
            Cartões {cartoes.data && <span className="contador">({cartoes.data.length})</span>}
          </h2>
          <button type="button" className="btn-primario" onClick={() => setAberto({ tipo: 'novo' })}>
            + Novo cartão
          </button>
        </div>

        {cartoes.isPending && <p className="vazio">Carregando…</p>}
        {cartoes.isError && (
          <div className="card-erro" role="alert">
            <p>{mensagemDe(cartoes.error)}</p>
            <button type="button" className="btn-sec" onClick={() => cartoes.refetch()}>
              Tentar de novo
            </button>
          </div>
        )}
        {cartoes.data?.length === 0 && <p className="vazio">Nenhum cartão cadastrado ainda.</p>}
        {cartoes.data && cartoes.data.length > 0 && (
          <div className="grade-cartoes">
            {cartoes.data.map((c) => (
              <CardCartao key={c.id} cartao={c} banco={bancoDe(c.banco)} aoAbrir={() => setAberto({ tipo: 'editar', id: c.id })} />
            ))}
          </div>
        )}
      </section>

      {aberto?.tipo === 'novo' && !excluir && <FormCartao cartao={null} inicial={formVazio()} aoSalvar={salvar} aoFechar={() => setAberto(null)} />}

      {emEdicao && !excluir && (
        <FormCartao
          key={emEdicao.id}
          cartao={emEdicao}
          inicial={formDoCartao(emEdicao)}
          aoSalvar={salvar}
          aoFechar={() => setAberto(null)}
          // Cartão da Pluggy volta na próxima sincronização: sem botão de apagar (decisão 6).
          aoApagar={emEdicao.origem === 'pluggy' ? undefined : () => setExcluir(emEdicao)}
          numeros={{
            adicionar: async (final) => {
              await criarFinal(emEdicao.id, final)
              await recarregar()
            },
            mudar: async (finalId, mudanca) => {
              await atualizarFinal(emEdicao.id, finalId, mudanca)
              await recarregar()
            },
            apagar: async (finalId) => {
              await apagarFinal(emEdicao.id, finalId)
              await recarregar()
            },
          }}
        />
      )}

      {excluir && (
        <ConfirmarExclusao
          texto={`O cartão ${excluir.nome} e os números dele saem da lista. Só dá para apagar um cartão sem lançamentos.`}
          aoConfirmar={confirmarExclusao}
          aoFechar={() => setExcluir(null)}
        />
      )}
    </main>
  )
}
