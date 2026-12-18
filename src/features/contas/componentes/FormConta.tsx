import { useState, type FormEvent } from 'react'
import { CampoDinheiro } from '../../../components/CampoDinheiro'
import { Modal } from '../../../components/Modal'
import { SeloPluggy } from '../../../components/SeloPluggy'
import { errosDoServidor, mensagemDe } from '../../../lib/erros'
import type { Banco } from '../../dashboard/tipos'
import { ROTULO_TIPO_CONTA } from '../../dashboard/rotulos'
import type { Conta, DadosConta, TipoConta } from '../tipos'
import { validarConta, type Erros, type FormConta as Form } from '../validacao'

const TIPOS = Object.keys(ROTULO_TIPO_CONTA) as TipoConta[]

type Props = {
  /** `null` = conta nova */
  conta: Conta | null
  inicial: Form
  bancos: Banco[]
  /** Tipos que cada banco já tem (para só oferecer os livres: decisão 3) */
  ocupados: (banco: string) => TipoConta[]
  aoSalvar: (dados: DadosConta) => Promise<unknown>
  aoApagar?: () => void
  aoFechar: () => void
}

export function FormConta({ conta, inicial, bancos, ocupados, aoSalvar, aoApagar, aoFechar }: Props) {
  const [form, setForm] = useState<Form>(inicial)
  const [erros, setErros] = useState<Erros>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const criando = conta === null
  const daPluggy = conta?.origem === 'pluggy'
  const livres = form.banco ? TIPOS.filter((t) => !ocupados(form.banco).includes(t)) : TIPOS
  const bancoDe = (slug: string) => bancos.find((b) => b.slug === slug)

  const campo = <K extends keyof Form>(chave: K, valor: Form[K]) => {
    setForm((f) => ({ ...f, [chave]: valor }))
    setErros((e) => ({ ...e, [chave]: undefined }))
  }

  const escolherBanco = (banco: string) => {
    const tipos = banco ? TIPOS.filter((t) => !ocupados(banco).includes(t)) : TIPOS
    setForm((f) => ({ ...f, banco, tipo: f.tipo && tipos.includes(f.tipo) ? f.tipo : (tipos[0] ?? '') }))
    setErros((e) => ({ ...e, banco: undefined, tipo: undefined }))
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const locais = validarConta(form, criando, form.banco ? ocupados(form.banco) : [])
    setErros(locais)
    setErroGeral(null)
    if (Object.values(locais).some(Boolean) || form.saldo === null) return

    setEnviando(true)
    try {
      await aoSalvar(criando ? { banco: form.banco, tipo: form.tipo || undefined, saldo: form.saldo } : { saldo: form.saldo })
    } catch (erro) {
      const doServidor = errosDoServidor(erro)
      if (Object.keys(doServidor).length) setErros(doServidor)
      else setErroGeral(mensagemDe(erro))
    } finally {
      setEnviando(false)
    }
  }

  const erro = (chave: keyof Form) => erros[chave] && <span className="campo-erro">{erros[chave]}</span>

  return (
    <Modal titulo={criando ? 'Nova conta' : `${conta.tipo_nome} · ${bancoDe(conta.banco)?.nome ?? conta.banco}`} aoFechar={aoFechar} className="conta-modal">
      <form className="form-conta" onSubmit={enviar} noValidate>
        {daPluggy && (
          <p className="aviso info">
            <SeloPluggy origem="pluggy" /> Veio do banco: o saldo só muda pela conexão.
          </p>
        )}
        {erroGeral && (
          <p className="aviso erro" role="alert">
            {erroGeral}
          </p>
        )}

        {criando ? (
          <div className="linha-2">
            <label>
              Banco
              <select value={form.banco} onChange={(e) => escolherBanco(e.target.value)}>
                <option value="">Escolha…</option>
                {bancos.map((b) => (
                  <option key={b.slug} value={b.slug} disabled={ocupados(b.slug).length === TIPOS.length}>
                    {b.nome}
                    {ocupados(b.slug).length === TIPOS.length ? ' (já tem as duas)' : ''}
                  </option>
                ))}
              </select>
              {erro('banco')}
            </label>
            <label>
              Tipo
              <select value={form.tipo} onChange={(e) => campo('tipo', e.target.value as TipoConta | '')} disabled={!form.banco}>
                {livres.map((t) => (
                  <option key={t} value={t}>
                    {ROTULO_TIPO_CONTA[t]}
                  </option>
                ))}
              </select>
              {erro('tipo')}
            </label>
          </div>
        ) : (
          <p className="form-dica">Banco e tipo não mudam: para trocar, apague e cadastre outra conta.</p>
        )}

        <label>
          {criando ? 'Saldo inicial' : 'Saldo'}
          <CampoDinheiro centavos={form.saldo} aoMudar={(v) => campo('saldo', v)} permitirNegativo disabled={daPluggy} aria-invalid={!!erros.saldo} />
          {erro('saldo')}
          <span className="form-dica">Use o sinal de menos para saldo negativo (cheque especial).</span>
        </label>

        <div className="modal-acoes">
          {aoApagar && (
            <button type="button" className="btn-perigo apagar" onClick={aoApagar} disabled={enviando}>
              Apagar conta
            </button>
          )}
          <button type="button" className="btn-sec" onClick={aoFechar} disabled={enviando}>
            {daPluggy ? 'Fechar' : 'Cancelar'}
          </button>
          {!daPluggy && (
            <button className="btn-primario" disabled={enviando}>
              {enviando ? 'Salvando…' : criando ? 'Criar conta' : 'Salvar'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  )
}
