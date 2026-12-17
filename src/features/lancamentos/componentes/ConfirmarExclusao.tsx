import { useState } from 'react'
import { Modal } from '../../../components/Modal'
import { mensagemDe } from '../../../lib/erros'

type Props = { texto: string; aoConfirmar: () => Promise<unknown>; aoFechar: () => void }

/** Confirmação numa janela própria (sem `window.confirm`). */
export function ConfirmarExclusao({ texto, aoConfirmar, aoFechar }: Props) {
  const [apagando, setApagando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const confirmar = async () => {
    setApagando(true)
    setErro(null)
    try {
      await aoConfirmar()
    } catch (e) {
      setErro(mensagemDe(e))
      setApagando(false)
    }
  }

  return (
    <Modal titulo="Apagar?" aoFechar={aoFechar}>
      <p>{texto}</p>
      {erro && (
        <p className="aviso erro" role="alert">
          {erro}
        </p>
      )}
      <div className="modal-acoes">
        <button type="button" className="btn-sec" onClick={aoFechar} disabled={apagando}>
          Cancelar
        </button>
        <button type="button" className="btn-perigo" onClick={confirmar} disabled={apagando}>
          {apagando ? 'Apagando…' : 'Apagar'}
        </button>
      </div>
    </Modal>
  )
}
