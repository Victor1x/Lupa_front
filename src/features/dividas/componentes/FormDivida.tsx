import { useState, type FormEvent } from 'react'
import { CampoDinheiro } from '../../../components/CampoDinheiro'
import { Modal } from '../../../components/Modal'
import { SeloPluggy } from '../../../components/SeloPluggy'
import { errosDoServidor, mensagemDe } from '../../../lib/erros'
import type { Banco } from '../../dashboard/tipos'
import type { DadosDivida, Divida } from '../tipos'
import { corpoDe, validarDivida, type Erros, type FormDivida as Form } from '../validacao'

type Props = {
  /** `null` = dívida nova */
  divida: Divida | null
  inicial: Form
  bancos: Banco[]
  aoSalvar: (dados: DadosDivida, mensagem: string) => Promise<unknown>
  aoApagar?: () => void
  aoFechar: () => void
}

export function FormDivida({ divida, inicial, bancos, aoSalvar, aoApagar, aoFechar }: Props) {
  const [form, setForm] = useState<Form>(inicial)
  const [erros, setErros] = useState<Erros>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const criando = divida === null
  // D5: na dívida da Pluggy só a descrição muda.
  const daPluggy = divida?.origem === 'pluggy'

  const campo = <K extends keyof Form>(chave: K, valor: Form[K]) => {
    setForm((f) => ({ ...f, [chave]: valor }))
    setErros((e) => ({ ...e, [chave]: undefined }))
  }

  const salvar = async (corpo: DadosDivida, mensagem: string) => {
    setErroGeral(null)
    setEnviando(true)
    try {
      await aoSalvar(corpo, mensagem)
    } catch (erro) {
      const doServidor = errosDoServidor(erro)
      if (Object.keys(doServidor).length) setErros(doServidor)
      else setErroGeral(mensagemDe(erro))
    } finally {
      setEnviando(false)
    }
  }

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const locais = validarDivida(form, daPluggy)
    setErros(locais)
    if (Object.values(locais).some(Boolean)) return
    const corpo = daPluggy ? { descricao: form.descricao.trim() } : corpoDe(form)
    void salvar(corpo, criando ? 'Dívida criada.' : 'Dívida atualizada.')
  }

  // Decisão 3: zera o restante e as parcelas; o back marca como quitada.
  const quitar = () => void salvar({ restante: 0, parcelas_restantes: 0 }, 'Dívida marcada como quitada.')

  const erro = (chave: keyof Form) => erros[chave] && <span className="campo-erro">{erros[chave]}</span>

  return (
    <Modal titulo={criando ? 'Nova dívida' : divida.descricao} aoFechar={aoFechar} className="divida-modal">
      <form className="form-divida" onSubmit={enviar} noValidate>
        {daPluggy && (
          <p className="aviso info">
            <SeloPluggy origem="pluggy" /> Veio do banco: só a descrição muda aqui; o resto é atualizado pela conexão.
          </p>
        )}
        {erroGeral && (
          <p className="aviso erro" role="alert">
            {erroGeral}
          </p>
        )}

        <label>
          Descrição
          <input value={form.descricao} onChange={(e) => campo('descricao', e.target.value)} maxLength={80} aria-invalid={!!erros.descricao} />
          {erro('descricao')}
        </label>

        <label>
          Banco
          <select value={form.banco} onChange={(e) => campo('banco', e.target.value)} disabled={daPluggy} aria-invalid={!!erros.banco}>
            <option value="">Escolha…</option>
            {bancos.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.nome}
              </option>
            ))}
          </select>
          {erro('banco')}
        </label>

        <div className="linha-2">
          <label>
            Total
            <CampoDinheiro centavos={form.total} aoMudar={(v) => campo('total', v)} disabled={daPluggy} aria-invalid={!!erros.total} />
            {erro('total')}
          </label>
          <label>
            Restante
            <CampoDinheiro centavos={form.restante} aoMudar={(v) => campo('restante', v)} disabled={daPluggy} aria-invalid={!!erros.restante} />
            {erro('restante')}
          </label>
        </div>

        <div className="linha-3">
          <label>
            Parcela
            <CampoDinheiro centavos={form.parcela} aoMudar={(v) => campo('parcela', v)} disabled={daPluggy} aria-invalid={!!erros.parcela} />
            {erro('parcela')}
          </label>
          <label>
            Parcelas restantes
            <input
              inputMode="numeric"
              value={form.parcelas_restantes}
              onChange={(e) => campo('parcelas_restantes', e.target.value.replace(/\D/g, '').slice(0, 3))}
              disabled={daPluggy}
              aria-invalid={!!erros.parcelas_restantes}
            />
            {erro('parcelas_restantes')}
          </label>
          <label>
            Dia do vencimento
            <input
              inputMode="numeric"
              value={form.dia_vencimento}
              onChange={(e) => campo('dia_vencimento', e.target.value.replace(/\D/g, '').slice(0, 2))}
              disabled={daPluggy}
              aria-invalid={!!erros.dia_vencimento}
            />
            {erro('dia_vencimento')}
          </label>
        </div>

        <div className="modal-acoes">
          {aoApagar && (
            <button type="button" className="btn-perigo apagar" onClick={aoApagar} disabled={enviando}>
              Apagar dívida
            </button>
          )}
          {!criando && !daPluggy && !divida.quitada && (
            <button type="button" className="btn-sec" onClick={quitar} disabled={enviando}>
              Marcar como quitada
            </button>
          )}
          <button type="button" className="btn-sec" onClick={aoFechar} disabled={enviando}>
            Cancelar
          </button>
          <button className="btn-primario" disabled={enviando}>
            {enviando ? 'Salvando…' : criando ? 'Criar dívida' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
