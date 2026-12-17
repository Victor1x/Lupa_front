import { useSearchParams } from 'react-router'
import type { Paginado } from '../lib/paginacao'

type Props = { meta: Paginado<unknown>['meta'] }

/** "Anterior / Próxima" com a página na URL (`?page=`): o voltar do navegador funciona. */
export function Paginacao({ meta }: Props) {
  const [params, setParams] = useSearchParams()

  if (meta.last_page <= 1) return null

  const irPara = (pagina: number) => {
    const novos = new URLSearchParams(params)
    if (pagina === 1) novos.delete('page')
    else novos.set('page', String(pagina))
    setParams(novos)
  }

  return (
    <nav className="paginacao" aria-label="Paginação">
      <button className="btn-sec" onClick={() => irPara(meta.current_page - 1)} disabled={meta.current_page <= 1}>
        ← Anterior
      </button>
      <span>
        Página {meta.current_page} de {meta.last_page} · {meta.total} itens
      </span>
      <button className="btn-sec" onClick={() => irPara(meta.current_page + 1)} disabled={meta.current_page >= meta.last_page}>
        Próxima →
      </button>
    </nav>
  )
}
