import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ConfirmarExclusao } from '../../components/ConfirmarExclusao'
import { Dinheiro } from '../../components/Dinheiro'
import { SeloPluggy } from '../../components/SeloPluggy'
import { useAvisos } from '../../lib/avisos'
import { aposMudar, chaves } from '../../lib/chaves'
import { consultaDoPainel, mensagemDe } from '../../lib/erros'
import { buscarSaldos, listarBancos } from '../dashboard/api'
import { apagarConta, atualizarSaldo, criarConta, listarContas } from './api'
import { FormConta } from './componentes/FormConta'
import type { Conta, DadosConta } from './tipos'
import { formVazio } from './validacao'

type Aberto = { tipo: 'nova' } | { tipo: 'editar'; id: number }

const dataHoraBR = (iso: string | null): string =>
  iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

/** Tela de contas (nota 18): agrupadas por banco; só o saldo muda depois de criada. */
export function ContasPage() {
  const cache = useQueryClient()
  const avisos = useAvisos()
  const [aberto, setAberto] = useState<Aberto | null>(null)
  const [excluir, setExcluir] = useState<Conta | null>(null)

  const contas = useQuery({ queryKey: chaves.contas(), queryFn: listarContas })
  const bancos = useQuery({ queryKey: chaves.bancos, queryFn: listarBancos, staleTime: Infinity })
  // Total do topo: a soma é do back (decisão 2); sem contas o painel responde 404 → null.
  const saldos = useQuery({ queryKey: chaves.painel('saldos', {}), queryFn: consultaDoPainel(() => buscarSaldos({})) })

  const lista = contas.data ?? []
  const bancoDe = (slug: string) => bancos.data?.find((b) => b.slug === slug)
  const ocupados = (banco: string) => lista.filter((c) => c.banco === banco).map((c) => c.tipo)
  const emEdicao = aberto?.tipo === 'editar' ? lista.find((c) => c.id === aberto.id) : undefined

  // Agrupa na ordem que o back manda (por banco, depois tipo): só apresentação.
  const grupos = lista.reduce<{ banco: string; contas: Conta[] }[]>((acc, conta) => {
    const ultimo = acc[acc.length - 1]
    if (ultimo && ultimo.banco === conta.banco) ultimo.contas.push(conta)
    else acc.push({ banco: conta.banco, contas: [conta] })
    return acc
  }, [])

  /** T6: contas e painel. */
  const recarregar = () => aposMudar(cache, 'conta')

  const salvar = async (dados: DadosConta) => {
    if (emEdicao && dados.saldo !== undefined) {
      await atualizarSaldo(emEdicao.id, dados.saldo)
      avisos.ok('Saldo atualizado.')
    } else {
      await criarConta(dados)
      avisos.ok('Conta criada.')
    }
    setAberto(null)
    await recarregar()
  }

  const confirmarExclusao = async () => {
    if (!excluir) return
    await apagarConta(excluir.id)
    setExcluir(null)
    setAberto(null)
    avisos.ok('Conta apagada.')
    await recarregar()
  }

  return (
    <main className="conteudo">
      <section className="card">
        <div className="card-topo">
          <h2>
            Contas{' '}
            {saldos.data && (
              <span className="contador">
                · total <Dinheiro centavos={saldos.data.total} />
              </span>
            )}
          </h2>
          <button type="button" className="btn-primario" onClick={() => setAberto({ tipo: 'nova' })}>
            + Nova conta
          </button>
        </div>

        {contas.isPending && <p className="vazio">Carregando…</p>}
        {contas.isError && (
          <div className="card-erro" role="alert">
            <p>{mensagemDe(contas.error)}</p>
            <button type="button" className="btn-sec" onClick={() => contas.refetch()}>
              Tentar de novo
            </button>
          </div>
        )}
        {contas.data?.length === 0 && <p className="vazio">Nenhuma conta cadastrada ainda.</p>}

        <div className="grupos-contas">
          {grupos.map((g) => (
            <div key={g.banco} className="grupo-conta" style={{ ['--cor' as string]: bancoDe(g.banco)?.cor ?? 'var(--borda)' }}>
              <h3>{bancoDe(g.banco)?.nome ?? g.banco}</h3>
              {g.contas.map((c) => (
                <button key={c.id} type="button" className="conta-linha" onClick={() => setAberto({ tipo: 'editar', id: c.id })}>
                  <span>
                    {c.tipo_nome} <SeloPluggy origem={c.origem} />
                    <small>atualizado em {dataHoraBR(c.atualizado_em)}</small>
                  </span>
                  <b className={c.saldo < 0 ? 'negativo' : undefined}>
                    <Dinheiro centavos={c.saldo} />
                  </b>
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>

      {aberto?.tipo === 'nova' && !excluir && (
        <FormConta conta={null} inicial={formVazio()} bancos={bancos.data ?? []} ocupados={ocupados} aoSalvar={salvar} aoFechar={() => setAberto(null)} />
      )}

      {emEdicao && !excluir && (
        <FormConta
          key={emEdicao.id}
          conta={emEdicao}
          inicial={{ banco: emEdicao.banco, tipo: emEdicao.tipo, saldo: emEdicao.saldo }}
          bancos={bancos.data ?? []}
          ocupados={ocupados}
          aoSalvar={salvar}
          aoFechar={() => setAberto(null)}
          // Conta da Pluggy volta na próxima sincronização: sem botão de apagar (decisão 4).
          aoApagar={emEdicao.origem === 'pluggy' ? undefined : () => setExcluir(emEdicao)}
        />
      )}

      {excluir && (
        <ConfirmarExclusao
          texto={`A ${excluir.tipo_nome.toLowerCase()} do ${bancoDe(excluir.banco)?.nome ?? excluir.banco} sai da lista e do saldo do painel.`}
          aoConfirmar={confirmarExclusao}
          aoFechar={() => setExcluir(null)}
        />
      )}
    </main>
  )
}
