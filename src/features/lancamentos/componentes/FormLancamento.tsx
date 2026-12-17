import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent, type ReactNode } from 'react'
import { CampoDinheiro } from '../../../components/CampoDinheiro'
import { Modal } from '../../../components/Modal'
import { SeloPluggy } from '../../../components/SeloPluggy'
import { chaves } from '../../../lib/chaves'
import { hojeISO, mesDe, rotuloMes, somarMeses } from '../../../lib/datas'
import { errosDoServidor, mensagemDe } from '../../../lib/erros'
import { listarBancos } from '../../dashboard/api'
import { ROTULO_MEIO, ROTULO_NATUREZA } from '../../dashboard/rotulos'
import { listarCartoes, listarCategorias } from '../api'
import type { DadosLancamento, Meio, Natureza } from '../tipos'
import { validar, type Erros, type FormLancamento as Form, type Modo } from '../validacao'

/** Campos que vêm do banco num lançamento da Pluggy (o back recusa mudar: L8). */
const DO_BANCO = ['valor', 'data', 'hora', 'banco', 'cartao', 'final', 'parcelas'] as const

/** Mês da fatura paga: 12 meses antes e 2 depois (decisão 6). */
const mesesDaFatura = (): string[] => Array.from({ length: 15 }, (_, i) => somarMeses(mesDe(hojeISO()), 2 - i))


type Props = {
  titulo: ReactNode
  modo: Modo
  inicial: Form
  /** Veio da Pluggy: os campos do banco ficam bloqueados */
  daPluggy: boolean
  aoSalvar: (dados: DadosLancamento) => Promise<unknown>
  aoApagar?: () => void
  aoFechar: () => void
  /** Texto extra embaixo do título (ex.: as parcelas da compra) */
  detalhe?: ReactNode
}

/** Monta o corpo do pedido: só o que vale para a natureza e o meio escolhidos. */
function corpoDe(form: Form, modo: Modo, daPluggy: boolean): DadosLancamento {
  const noCartao = modo === 'parcelamento' || form.meio === 'cartao'
  const corpo: DadosLancamento = {
    data: form.data,
    hora: form.hora || null,
    descricao: form.descricao.trim(),
    valor: form.valor === null ? undefined : form.estorno ? -form.valor : form.valor,
    cartao: noCartao ? form.cartao : null,
    final: noCartao ? form.final : null,
    categoria: form.natureza === 'gasto' || modo === 'parcelamento' ? form.categoria || null : null,
  }
  // O cartão já diz o banco: só manda o banco sem cartão (L3).
  if (!noCartao) corpo.banco = form.banco
  if (modo !== 'parcelamento') {
    corpo.natureza = form.natureza
    corpo.meio = form.meio
    corpo.fatura_paga =
      form.natureza === 'pagamento_fatura' && form.faturaCartao !== null && form.faturaCompetencia
        ? { cartao: form.faturaCartao, competencia: form.faturaCompetencia }
        : null
  }
  if (form.parcelas !== '' && modo !== 'lancamento') corpo.parcelas = Number(form.parcelas)
  // Lançamento editado sem fatura não manda fatura_paga (Pluggy pode ter pagamento sem fatura).
  if (modo === 'lancamento' && corpo.fatura_paga === null && form.natureza === 'pagamento_fatura') delete corpo.fatura_paga
  if (daPluggy) for (const campo of DO_BANCO) delete corpo[campo]
  return corpo
}

export function FormLancamento({ titulo, modo, inicial, daPluggy, aoSalvar, aoApagar, aoFechar, detalhe }: Props) {
  const [form, setForm] = useState<Form>(inicial)
  const [erros, setErros] = useState<Erros>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const bancos = useQuery({ queryKey: chaves.bancos, queryFn: listarBancos, staleTime: Infinity })
  const cartoes = useQuery({ queryKey: chaves.cartoes, queryFn: listarCartoes })
  const categorias = useQuery({ queryKey: chaves.categorias, queryFn: listarCategorias, staleTime: Infinity })

  const campo = <K extends keyof Form>(chave: K, valor: Form[K]) => {
    setForm((f) => ({ ...f, [chave]: valor }))
    setErros((e) => ({ ...e, [chave]: undefined }))
  }

  const bloqueado = (nome: (typeof DO_BANCO)[number]) => daPluggy && (DO_BANCO as readonly string[]).includes(nome)
  const noCartao = modo === 'parcelamento' || form.meio === 'cartao'
  const cartaoEscolhido = cartoes.data?.find((c) => c.id === form.cartao)
  const ehGasto = form.natureza === 'gasto' || modo === 'parcelamento'

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const locais = validar(form, modo)
    // Campos bloqueados não vão para o back: não adianta acusar erro neles.
    if (daPluggy) for (const nome of DO_BANCO) delete locais[nome]
    setErros(locais)
    setErroGeral(null)
    if (Object.values(locais).some(Boolean)) return

    setEnviando(true)
    try {
      await aoSalvar(corpoDe(form, modo, daPluggy))
    } catch (erro) {
      const doServidor = errosDoServidor(erro)
      if (Object.keys(doServidor).length) {
        // `fatura_paga.cartao` e parecidos aparecem no grupo da fatura.
        const agrupados: Erros = {}
        for (const [chave, texto] of Object.entries(doServidor)) agrupados[chave.split('.')[0]] = texto
        setErros(agrupados)
      } else {
        setErroGeral(mensagemDe(erro))
      }
    } finally {
      setEnviando(false)
    }
  }

  const erro = (chave: string) => erros[chave] && <span className="campo-erro">{erros[chave]}</span>

  return (
    <Modal titulo={titulo} aoFechar={aoFechar} className="lancamento-modal">
      <form className="form-lancamento" onSubmit={enviar} noValidate>
        {daPluggy && (
          <p className="aviso info">
            <SeloPluggy origem="pluggy" /> Veio do banco: valor, data, banco, cartão e parcelas só mudam pela conexão.
          </p>
        )}
        {detalhe}
        {erroGeral && (
          <p className="aviso erro" role="alert">
            {erroGeral}
          </p>
        )}

        {modo !== 'parcelamento' && (
          <label>
            Natureza
            <select value={form.natureza} onChange={(e) => campo('natureza', e.target.value as Natureza)}>
              {(Object.entries(ROTULO_NATUREZA) as [Natureza, string][]).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          Descrição
          <input value={form.descricao} onChange={(e) => campo('descricao', e.target.value)} maxLength={150} required />
          {erro('descricao')}
        </label>

        <div className="linha-2">
          <label>
            {modo === 'parcelamento' ? 'Valor total' : 'Valor'}
            <CampoDinheiro centavos={form.valor} aoMudar={(v) => campo('valor', v)} disabled={bloqueado('valor')} aria-invalid={!!erros.valor} />
            {erro('valor')}
          </label>
          <div className="linha-2">
            <label>
              {modo === 'parcelamento' ? 'Data da compra' : 'Data'}
              <input type="date" value={form.data} onChange={(e) => campo('data', e.target.value)} disabled={bloqueado('data')} required />
              {erro('data')}
            </label>
            <label>
              Hora
              <input type="time" value={form.hora} onChange={(e) => campo('hora', e.target.value)} disabled={bloqueado('hora')} />
              {erro('hora')}
            </label>
          </div>
        </div>

        {form.natureza === 'gasto' && modo !== 'parcelamento' && (
          <label className="check">
            <input type="checkbox" checked={form.estorno} onChange={(e) => campo('estorno', e.target.checked)} disabled={bloqueado('valor')} />
            É estorno (dinheiro devolvido)
          </label>
        )}

        {modo !== 'parcelamento' && (
          <label>
            Meio
            <select value={form.meio} onChange={(e) => campo('meio', e.target.value as Meio)}>
              {(Object.entries(ROTULO_MEIO) as [Meio, string][]).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
          </label>
        )}

        {noCartao ? (
          <div className="linha-2">
            <label>
              Cartão
              <select
                value={form.cartao ?? ''}
                onChange={(e) => {
                  campo('cartao', e.target.value ? Number(e.target.value) : null)
                  campo('final', null)
                }}
                disabled={bloqueado('cartao')}
              >
                <option value="">Escolha…</option>
                {cartoes.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} ({bancos.data?.find((b) => b.slug === c.banco)?.nome ?? c.banco})
                  </option>
                ))}
              </select>
              {erro('cartao')}
            </label>
            <label>
              Número do cartão
              <select value={form.final ?? ''} onChange={(e) => campo('final', e.target.value ? Number(e.target.value) : null)} disabled={bloqueado('final') || !cartaoEscolhido?.finais.length}>
                <option value="">Sem número</option>
                {cartaoEscolhido?.finais.map((f) => (
                  <option key={f.id} value={f.id}>
                    •••• {f.final}
                    {f.virtual ? ' (virtual)' : ''}
                    {f.apelido ? ` · ${f.apelido}` : ''}
                  </option>
                ))}
              </select>
              {erro('final')}
            </label>
          </div>
        ) : (
          <label>
            Banco
            <select value={form.banco} onChange={(e) => campo('banco', e.target.value)} disabled={bloqueado('banco')}>
              <option value="">Escolha…</option>
              {bancos.data?.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.nome}
                </option>
              ))}
            </select>
            {erro('banco')}
          </label>
        )}

        {noCartao && form.natureza === 'gasto' && modo !== 'lancamento' && (
          <label>
            Parcelar em
            <select value={form.parcelas} onChange={(e) => campo('parcelas', e.target.value)} disabled={bloqueado('parcelas')}>
              {modo === 'novo' && <option value="">À vista</option>}
              {Array.from({ length: 47 }, (_, i) => i + 2).map((n) => (
                <option key={n} value={n}>
                  {n}x
                </option>
              ))}
            </select>
            {erro('parcelas')}
          </label>
        )}

        {ehGasto && (
          <label>
            Categoria
            <select value={form.categoria} onChange={(e) => campo('categoria', e.target.value)}>
              <option value="">Sem categoria</option>
              {categorias.data?.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.icone} {c.nome}
                </option>
              ))}
            </select>
            {erro('categoria')}
          </label>
        )}

        {form.natureza === 'pagamento_fatura' && modo !== 'parcelamento' && (
          <fieldset className="grupo-fatura">
            <legend>Fatura paga</legend>
            <div className="linha-2">
              <label>
                Cartão
                <select value={form.faturaCartao ?? ''} onChange={(e) => campo('faturaCartao', e.target.value ? Number(e.target.value) : null)}>
                  <option value="">Escolha…</option>
                  {cartoes.data?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Mês da fatura
                <select value={form.faturaCompetencia} onChange={(e) => campo('faturaCompetencia', e.target.value)}>
                  <option value="">Escolha…</option>
                  {mesesDaFatura().map((m) => (
                    <option key={m} value={m}>
                      {rotuloMes(m)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {erro('fatura_paga')}
          </fieldset>
        )}

        <div className="modal-acoes">
          {aoApagar && (
            <button type="button" className="btn-perigo apagar" onClick={aoApagar} disabled={enviando}>
              {modo === 'parcelamento' ? 'Apagar a compra' : 'Apagar'}
            </button>
          )}
          <button type="button" className="btn-sec" onClick={aoFechar} disabled={enviando}>
            Cancelar
          </button>
          <button className="btn-primario" disabled={enviando}>
            {enviando ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
