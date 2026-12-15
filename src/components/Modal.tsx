import { useEffect, useId, type ReactNode } from 'react'

type Props = {
  titulo: ReactNode
  aoFechar: () => void
  children: ReactNode
  className?: string
}

/** Modal central: fecha com Esc ou clique fora, com role="dialog" e título ligado. */
export function Modal({ titulo, aoFechar, children, className }: Props) {
  const idTitulo = useId()

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFechar()
    }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [aoFechar])

  return (
    <div className="modal-fundo" onClick={aoFechar}>
      <div
        className={['modal', className].filter(Boolean).join(' ')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={idTitulo}>{titulo}</h2>
        {children}
      </div>
    </div>
  )
}
