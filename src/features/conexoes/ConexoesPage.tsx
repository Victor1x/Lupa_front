import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Modal } from '../../components/Modal'
import { useAvisos } from '../../lib/avisos'
import { aposImportar, aposMudar, chaves } from '../../lib/chaves'
import { mensagemDe } from '../../lib/erros'
import { listarBancos } from '../dashboard/api'
import { desconectar, listarConexoes, pedirConnectToken, registrarConexao, sincronizarConexao, trocarBanco } from './api'
import { CartaoConexao } from './componentes/CartaoConexao'
import { TrocarBanco } from './componentes/TrocarBanco'
import { WidgetPluggy } from './componentes/WidgetPluggy'
import type { Conexao } from './tipos'

/** Enquanto alguma conexão importa os dados, a lista é relida a cada 10 s (decisão 4). */
const INTERVALO = 10_000

/** Widget aberto: conexão nova, ou reconexão de uma existente. */
type Widget = { connectToken: string; conexao?: Conexao }

export function ConexoesPage() {
  const cache = useQueryClient()
  const avisos = useAvisos()
  const [widget, setWidget] = useState<Widget | null>(null)
  const [confirmar, setConfirmar] = useState<Conexao | null>(null)
  const [trocando, setTrocando] = useState<Conexao | null>(null)

  const lista = useQuery({
    queryKey: chaves.conexoes,
    queryFn: listarConexoes,
    refetchInterval: (consulta) => (consulta.state.data?.some((c) => c.status === 'UPDATING') ? INTERVALO : false),
  })

  const bancos = useQuery({ queryKey: chaves.bancos, queryFn: listarBancos, staleTime: Infinity })
  const nomeDoBanco = (slug: string | null) => (slug ? (bancos.data?.find((b) => b.slug === slug)?.nome ?? slug) : null)

  const recarregar = () => aposMudar(cache, 'conexao')
  const falhou = avisos.erro

  const abrirWidget = useMutation({
    mutationFn: (conexao?: Conexao) => pedirConnectToken(conexao?.id),
    onSuccess: (ct, conexao) => setWidget({ connectToken: ct.token, conexao }),
    onError: falhou,
  })

  const concluir = useMutation({
    mutationFn: async ({ itemId, conexao }: { itemId: string; conexao?: Conexao }) => {
      // Reconexão: o item já existe no Lupa; só pede para sincronizar de novo.
      if (conexao) await sincronizarConexao(conexao.id)
      else await registrarConexao(itemId)
    },
    onSuccess: (_, { conexao }) =>
      avisos.ok(conexao ? 'Banco reconectado. Atualizando os dados…' : 'Banco conectado. Importando seus dados…'),
    onError: falhou,
    onSettled: recarregar,
  })

  const sincronizar = useMutation({
    mutationFn: (conexao: Conexao) => sincronizarConexao(conexao.id),
    onSuccess: (_, conexao) =>
      avisos.ok(conexao.atualiza_sozinha ? 'Buscando o que o Meu Pluggy já trouxe…' : 'Sincronização pedida. Atualizando os dados…'),
    onError: falhou,
    onSettled: recarregar,
  })

  const remover = useMutation({
    mutationFn: (conexao: Conexao) => desconectar(conexao.id),
    onSuccess: (_, conexao) => {
      setConfirmar(null)
      avisos.ok(`${conexao.conector_nome} desconectado. Os dados continuam no Lupa.`)
    },
    onError: (erro) => {
      setConfirmar(null)
      falhou(erro)
    },
    onSettled: recarregar,
  })

  /** A6: os dados mudaram de banco, então tudo recarrega (inclusive a lista de bancos). */
  const confirmarTroca = async (banco: string) => {
    if (!trocando) return
    await trocarBanco(trocando.id, banco)
    avisos.ok(`${trocando.conector_nome} agora está ligado a ${nomeDoBanco(banco)}.`)
    setTrocando(null)
    await aposImportar(cache)
  }

  const ocupado = abrirWidget.isPending || concluir.isPending || sincronizar.isPending || remover.isPending
  const conexoes = lista.data ?? []

  return (
    <main className="conteudo conexoes">
      <div className="card-topo conexoes-topo">
        <div>
          <h2>Conexões</h2>
          <small className="contador">Bancos ligados ao Lupa pelo Open Finance (Pluggy)</small>
        </div>
        <button className="btn-primario" onClick={() => abrirWidget.mutate(undefined)} disabled={ocupado}>
          {abrirWidget.isPending && !abrirWidget.variables ? 'Abrindo…' : 'Conectar banco'}
        </button>
      </div>

      {lista.isPending ? (
        <p className="vazio">Carregando as conexões…</p>
      ) : lista.isError ? (
        <p className="aviso">{mensagemDe(lista.error)}</p>
      ) : conexoes.length === 0 ? (
        <div className="card vazio">
          <p>Nenhum banco conectado ainda.</p>
          <button className="btn-primario" onClick={() => abrirWidget.mutate(undefined)} disabled={ocupado}>
            Conectar banco
          </button>
        </div>
      ) : (
        <div className="grid-conexoes">
          {conexoes.map((conexao) => (
            <CartaoConexao
              key={conexao.id}
              conexao={conexao}
              nomeBanco={nomeDoBanco(conexao.banco)}
              ocupado={ocupado}
              aoSincronizar={() => sincronizar.mutate(conexao)}
              aoReconectar={() => abrirWidget.mutate(conexao)}
              aoDesconectar={() => setConfirmar(conexao)}
              aoTrocarBanco={() => setTrocando(conexao)}
            />
          ))}
        </div>
      )}

      {widget && (
        <WidgetPluggy
          connectToken={widget.connectToken}
          itemParaAtualizar={widget.conexao?.pluggy_item_id}
          aoConcluir={(itemId) => {
            concluir.mutate({ itemId, conexao: widget.conexao })
            setWidget(null)
          }}
          aoFalhar={avisos.erro}
          aoFechar={() => setWidget(null)}
        />
      )}

      {trocando && (
        <TrocarBanco conexao={trocando} bancos={bancos.data ?? []} aoTrocar={confirmarTroca} aoFechar={() => setTrocando(null)} />
      )}

      {confirmar && (
        <Modal titulo={`Desconectar ${confirmar.conector_nome}?`} aoFechar={() => setConfirmar(null)}>
          <p>
            O Lupa para de buscar dados deste banco. Os dados que vieram dele (contas, cartões, lançamentos, faturas e
            dívidas) ficam no Lupa e passam a ser editáveis à mão.
          </p>
          <div className="modal-acoes">
            <button className="btn-sec" onClick={() => setConfirmar(null)}>
              Cancelar
            </button>
            <button className="btn-perigo" onClick={() => remover.mutate(confirmar)} disabled={remover.isPending}>
              {remover.isPending ? 'Desconectando…' : 'Desconectar'}
            </button>
          </div>
        </Modal>
      )}
    </main>
  )
}
