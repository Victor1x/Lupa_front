import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { mensagemDe } from '../../../lib/erros'

type Props<T> = {
  titulo: string
  consulta: UseQueryResult<T | null>
  /** Texto quando a rota responde "sem dados" (404 do painel) */
  vazio: string
  /** O que mostrar no lugar do texto de vazio (ex.: o gráfico com os botões de filtro) */
  seVazio?: ReactNode
  classe?: string
  children: (dados: T) => ReactNode
}

/** Estado de um card do painel: carregando, erro (só neste card), sem dados ou o conteúdo. */
export function CardConsulta<T>({ titulo, consulta, vazio, seVazio, classe = 'card', children }: Props<T>) {
  const casca = (conteudo: ReactNode) => (
    <div className={classe}>
      <div className="card-topo">
        <h2>{titulo}</h2>
      </div>
      {conteudo}
    </div>
  )

  if (consulta.isPending) return casca(<p className="vazio">Carregando…</p>)

  if (consulta.isError) {
    return casca(
      <div className="card-erro" role="alert">
        <p>{mensagemDe(consulta.error)}</p>
        <button type="button" className="btn-sec" onClick={() => consulta.refetch()}>
          Tentar de novo
        </button>
      </div>,
    )
  }

  if (consulta.data === null) return seVazio ?? casca(<p className="vazio">{vazio}</p>)

  return children(consulta.data)
}
