import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Modal } from '../../components/Modal'
import { ApiError } from '../../lib/api'
import { useAuth } from '../auth/contexto'
import { desconectar, listarConexoes, pedirConnectToken, registrarConexao, sincronizarConexao } from './api'
import { CartaoConexao } from './componentes/CartaoConexao'
import { WidgetPluggy } from './componentes/WidgetPluggy'
import type { Conexao } from './tipos'

const CHAVE = ['conexoes'] as const

/** Enquanto alguma conexão importa os dados, a lista é relida a cada 10 s (decisão 4). */
const INTERVALO = 10_000

/** Widget aberto: conexão nova, ou reconexão de uma existente. */
type Widget = { connectToken: string; conexao?: Conexao }

const mensagem = (erro: unknown) => (erro instanceof ApiError ? erro.message : 'Algo deu errado. Tente de novo.')

export function ConexoesPage() {
  const token = useAuth().sessao!.token
  const cache = useQueryClient()
  const [widget, setWidget] = useState<Widget | null>(null)
  const [confirmar, setConfirmar] = useState<Conexao | null>(null)
  const [aviso, setAviso] = useState<{ texto: string; ok?: boolean } | null>(null)

  const lista = useQuery({
    queryKey: CHAVE,
    queryFn: () => listarConexoes(token),
    refetchInterval: (consulta) => (consulta.state.data?.some((c) => c.status === 'UPDATING') ? INTERVALO : false),
  })

  const recarregar = () => cache.invalidateQueries({ queryKey: CHAVE })
  const falhou = (erro: unknown) => setAviso({ texto: mensagem(erro) })

  const abrirWidget = useMutation({
    mutationFn: (conexao?: Conexao) => pedirConnectToken(token, conexao?.id),
    onSuccess: (ct, conexao) => {
      setAviso(null)
      setWidget({ connectToken: ct.token, conexao })
    },
    onError: falhou,
  })

  const concluir = useMutation({
    mutationFn: async ({ itemId, conexao }: { itemId: string; conexao?: Conexao }) => {
      // Reconexão: o item já existe no Lupa; só pede para sincronizar de novo.
      if (conexao) await sincronizarConexao(token, conexao.id)
      else await registrarConexao(token, itemId)
    },
    onSuccess: (_, { conexao }) =>
      setAviso({ ok: true, texto: conexao ? 'Banco reconectado. Atualizando os dados…' : 'Banco conectado. Importando seus dados…' }),
    onError: falhou,
    onSettled: recarregar,
  })

  const sincronizar = useMutation({
    mutationFn: (conexao: Conexao) => sincronizarConexao(token, conexao.id),
    onSuccess: () => setAviso(null),
    onError: falhou,
    onSettled: recarregar,
  })

  const remover = useMutation({
    mutationFn: (conexao: Conexao) => desconectar(token, conexao.id),
    onSuccess: (_, conexao) => {
      setConfirmar(null)
      setAviso({ ok: true, texto: `${conexao.conector_nome} desconectado. Os dados continuam no Lupa.` })
    },
    onError: (erro) => {
      setConfirmar(null)
      falhou(erro)
    },
    onSettled: recarregar,
  })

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

      {aviso && (
        <p className={aviso.ok ? 'aviso ok' : 'aviso'} role="status" onClick={() => setAviso(null)} title="Fechar">
          {aviso.texto}
        </p>
      )}

      {lista.isPending ? (
        <p className="vazio">Carregando as conexões…</p>
      ) : lista.isError ? (
        <p className="aviso">{mensagem(lista.error)}</p>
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
              ocupado={ocupado}
              aoSincronizar={() => sincronizar.mutate(conexao)}
              aoReconectar={() => abrirWidget.mutate(conexao)}
              aoDesconectar={() => setConfirmar(conexao)}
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
          aoFalhar={(texto) => setAviso({ texto })}
          aoFechar={() => setWidget(null)}
        />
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
