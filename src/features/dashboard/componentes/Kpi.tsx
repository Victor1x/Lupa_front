import type { ReactNode } from 'react'

type Props = {
  icone: string
  titulo: string
  valor: ReactNode
  linhas?: ReactNode[]
  aoClicar?: () => void
  dica?: string
}

export function Kpi({ icone, titulo, valor, linhas = [], aoClicar, dica }: Props) {
  const conteudo = (
    <>
      <div className="kpi-topo">
        <span className="kpi-icone" aria-hidden="true">{icone}</span>
        {titulo}
        {aoClicar && <span className="kpi-abrir" aria-hidden="true">›</span>}
      </div>
      <div className="kpi-valor">{valor}</div>
      {linhas.map((linha, i) => (
        <small key={i}>{linha}</small>
      ))}
    </>
  )

  return aoClicar ? (
    <button type="button" className="card kpi-clicavel" onClick={aoClicar} title={dica}>
      {conteudo}
    </button>
  ) : (
    <div className="card">{conteudo}</div>
  )
}
