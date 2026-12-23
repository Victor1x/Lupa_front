import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Modal } from '../../../components/Modal'
import { useAvisos } from '../../../lib/avisos'
import { aposMudar, chaves } from '../../../lib/chaves'
import { errosDoServidor, mensagemDe } from '../../../lib/erros'
import { listarCategorias } from '../../lancamentos/api'
import { personalizarNumero } from '../api'
import type { CartaoDoMes, NumeroDoCartao } from '../tipos'

type Props = { cartao: CartaoDoMes; numero: NumeroDoCartao; aoFechar: () => void }

const MAXIMO_APELIDO = 40

/**
 * Apelido e categoria dos gastos de um número do cartão (igual à janela do Pindaíba).
 * Com categoria, o back muda todos os gastos daquele número e os novos da Pluggy entram nela.
 */
export function JanelaNumeroCartao({ cartao, numero, aoFechar }: Props) {
  const cache = useQueryClient()
  const avisos = useAvisos()
  const categorias = useQuery({ queryKey: chaves.categorias, queryFn: listarCategorias, staleTime: Infinity })
  const [apelido, setApelido] = useState(numero.apelido ?? '')
  const [categoria, setCategoria] = useState(numero.categoria?.slug ?? '')
  const [erros, setErros] = useState<Record<string, string>>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const nomeDaCategoria = categorias.data?.find((c) => c.slug === categoria)?.nome ?? numero.categoria?.nome ?? categoria

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setErroGeral(null)
    const limpo = apelido.trim()
    if (limpo.length > MAXIMO_APELIDO) {
      setErros({ apelido: `O apelido pode ter até ${MAXIMO_APELIDO} caracteres.` })
      return
    }
    setErros({})

    // Só o que mudou vai no PATCH.
    const corpo: { apelido?: string | null; categoria?: string | null } = {}
    if ((limpo || null) !== numero.apelido) corpo.apelido = limpo || null
    if ((categoria || null) !== (numero.categoria?.slug ?? null)) corpo.categoria = categoria || null
    if (Object.keys(corpo).length === 0) {
      aoFechar()
      return
    }

    setEnviando(true)
    try {
      const recategorizados = await personalizarNumero(cartao.id, numero.id, corpo)
      await aposMudar(cache, 'cartao')
      avisos.ok(
        recategorizados > 0
          ? `Cartão •• ${numero.final} salvo. ${recategorizados} gasto(s) foram para ${nomeDaCategoria}.`
          : `Cartão •• ${numero.final} salvo.`,
      )
      aoFechar()
    } catch (erro) {
      const doServidor = errosDoServidor(erro)
      if (Object.keys(doServidor).length) setErros(doServidor)
      else setErroGeral(mensagemDe(erro))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={`Cartão •• ${numero.final}`} aoFechar={aoFechar} className="janela-numero">
      <form onSubmit={enviar} noValidate>
        <p className="nota">
          {cartao.nome} · {numero.virtual ? 'cartão virtual/adicional' : 'cartão principal'}
        </p>
        {erroGeral && (
          <p className="aviso erro" role="alert">
            {erroGeral}
          </p>
        )}
        <label>
          Apelido
          <input value={apelido} onChange={(e) => setApelido(e.target.value)} placeholder="Ex.: iFood, Netflix, Uber" maxLength={MAXIMO_APELIDO} autoFocus />
          {erros.apelido && <span className="campo-erro">{erros.apelido}</span>}
        </label>
        <label>
          Categoria dos gastos deste cartão
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Manter a categoria de cada compra</option>
            {(categorias.data ?? []).map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.icone} {c.nome}
              </option>
            ))}
          </select>
          {erros.categoria && <span className="campo-erro">{erros.categoria}</span>}
        </label>
        {categoria && (
          <p className="nota">
            Todos os gastos deste cartão (e os que chegarem do banco) vão para <b>{nomeDaCategoria}</b>.
          </p>
        )}
        <div className="modal-acoes">
          <button type="button" className="btn-sec" onClick={aoFechar}>
            Cancelar
          </button>
          <button type="submit" className="btn-primario" disabled={enviando}>
            {enviando ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
