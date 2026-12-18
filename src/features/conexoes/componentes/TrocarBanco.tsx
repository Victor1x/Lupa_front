import { useState, type FormEvent } from 'react'
import { Modal } from '../../../components/Modal'
import { errosDoServidor, mensagemDe } from '../../../lib/erros'
import type { Banco } from '../../dashboard/tipos'
import type { Conexao } from '../tipos'

type Props = {
  conexao: Conexao
  bancos: Banco[]
  aoTrocar: (banco: string) => Promise<unknown>
  aoFechar: () => void
}

/**
 * Escolhe o banco do Lupa ligado à conexão (A4). O back move contas, cartões, lançamentos e
 * dívidas da conexão para o banco escolhido: por isso o aviso, e o botão diz o que acontece.
 */
export function TrocarBanco({ conexao, bancos, aoTrocar, aoFechar }: Props) {
  const [banco, setBanco] = useState(conexao.banco ?? '')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (!banco) {
      setErro('Escolha o banco.')
      return
    }
    setErro(null)
    setEnviando(true)
    try {
      await aoTrocar(banco)
    } catch (falha) {
      // A5: o 422 do back aparece embaixo do seletor.
      setErro(errosDoServidor(falha).banco ?? mensagemDe(falha))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={`Banco de ${conexao.conector_nome}`} aoFechar={aoFechar}>
      <form className="form-trocar-banco" onSubmit={enviar} noValidate>
        <p className="aviso info">
          As contas, os cartões, os lançamentos e as dívidas desta conexão vão junto para o banco escolhido. Se o banco
          antigo ficar vazio, o Lupa apaga ele.
        </p>
        <label>
          Banco no Lupa
          <select
            value={banco}
            onChange={(e) => {
              setBanco(e.target.value)
              setErro(null)
            }}
            aria-invalid={!!erro}
          >
            <option value="">Escolha…</option>
            {bancos.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.nome}
              </option>
            ))}
          </select>
          {erro && <span className="campo-erro">{erro}</span>}
        </label>
        <div className="modal-acoes">
          <button type="button" className="btn-sec" onClick={aoFechar} disabled={enviando}>
            Cancelar
          </button>
          <button className="btn-primario" disabled={enviando || banco === conexao.banco}>
            {enviando ? 'Movendo…' : 'Trocar e mover os dados'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
