import type { Conexao, StatusConexao } from '../tipos'

type Props = {
  conexao: Conexao
  /** Nome do banco do Lupa ligado à conexão (A3) */
  nomeBanco: string | null
  ocupado: boolean
  aoSincronizar: () => void
  aoReconectar: () => void
  aoDesconectar: () => void
  aoTrocarBanco: () => void
}

/** Cor do chip por status. O texto vem do back (`status_nome`). */
const COR: Record<StatusConexao, string> = {
  UPDATED: 'var(--pos)',
  UPDATING: '#3b82f6',
  OUTDATED: '#d97706',
  LOGIN_ERROR: 'var(--neg)',
  WAITING_USER_INPUT: 'var(--neg)',
}

/** Só a pessoa resolve estes: precisa reconectar pelo widget. */
const PRECISA_RECONECTAR: StatusConexao[] = ['LOGIN_ERROR', 'WAITING_USER_INPUT']

const quando = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(', ', ' às ')

export function CartaoConexao({ conexao, nomeBanco, ocupado, aoSincronizar, aoReconectar, aoDesconectar, aoTrocarBanco }: Props) {
  const atualizando = conexao.status === 'UPDATING'
  const reconectar = PRECISA_RECONECTAR.includes(conexao.status)

  return (
    <article className="card conexao">
      <div className="conexao-topo">
        <h3>{conexao.conector_nome}</h3>
        <span className="chip" style={{ ['--cor' as string]: COR[conexao.status] }}>
          {atualizando && <span className="girando" aria-hidden="true">⟳ </span>}
          {conexao.status_nome}
        </span>
      </div>

      <p className="conexao-info">
        {atualizando
          ? 'Importando seus dados… Pode levar alguns minutos.'
          : conexao.sincronizado_em
            ? `Atualizado em ${quando(conexao.sincronizado_em)}`
            : 'Ainda não sincronizado.'}
      </p>
      {conexao.erro && <p className="conexao-erro neg">{conexao.erro}</p>}
      <p className="conexao-banco">
        Banco no Lupa: <b>{nomeBanco ?? 'Banco não identificado'}</b>{' '}
        <button type="button" className="link" onClick={aoTrocarBanco} disabled={ocupado || atualizando}>
          Trocar banco
        </button>
      </p>
      {conexao.atualiza_sozinha && (
        <p className="conexao-info">O Meu Pluggy atualiza seus dados sozinho; aqui você só busca o que já chegou.</p>
      )}

      <div className="conexao-acoes">
        {reconectar ? (
          <button className="btn-primario" onClick={aoReconectar} disabled={ocupado}>
            Reconectar
          </button>
        ) : (
          <button className="btn-sec" onClick={aoSincronizar} disabled={ocupado || atualizando}>
            {conexao.atualiza_sozinha ? 'Buscar dados' : 'Sincronizar'}
          </button>
        )}
        <button className="btn-sec" onClick={aoDesconectar} disabled={ocupado}>
          Desconectar
        </button>
      </div>
    </article>
  )
}
