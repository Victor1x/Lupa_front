import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { CampoDinheiro } from '../../../components/CampoDinheiro'
import { Modal } from '../../../components/Modal'
import { SeloPluggy } from '../../../components/SeloPluggy'
import { chaves } from '../../../lib/chaves'
import { errosDoServidor, mensagemDe } from '../../../lib/erros'
import { listarBancos } from '../../dashboard/api'
import type { Cartao, DadosCartao, DadosFinal } from '../tipos'
import { IGUAL_AO_FECHAMENTO, validarCartao, type Erros, type FormCartao as Form } from '../validacao'
import { NumerosDoCartao } from './NumerosDoCartao'

type Props = {
  /** `null` = cartão novo */
  cartao: Cartao | null
  inicial: Form
  aoSalvar: (dados: DadosCartao) => Promise<unknown>
  /** Números do cartão já salvo: cada mudança vai para a API na hora (decisão 2) */
  numeros?: {
    adicionar: (final: DadosFinal) => Promise<unknown>
    mudar: (finalId: number, mudanca: Partial<Omit<DadosFinal, 'final'>>) => Promise<unknown>
    apagar: (finalId: number) => Promise<unknown>
  }
  aoApagar?: () => void
  aoFechar: () => void
}

export function FormCartao({ cartao, inicial, aoSalvar, numeros, aoApagar, aoFechar }: Props) {
  const [form, setForm] = useState<Form>(inicial)
  const [erros, setErros] = useState<Erros>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const bancos = useQuery({ queryKey: chaves.bancos, queryFn: listarBancos, staleTime: Infinity })

  const criando = cartao === null
  const daPluggy = cartao?.origem === 'pluggy'
  // C5: o que veio do banco não muda pela tela.
  const limiteBloqueado = daPluggy
  const fechamentoBloqueado = daPluggy && !!cartao?.dias_do_banco.fechamento
  const vencimentoBloqueado = daPluggy && !!cartao?.dias_do_banco.vencimento
  // C6: o back remaneja as compras de fatura quando o fechamento muda.
  const fechamentoMudou = !criando && form.fechamento !== inicial.fechamento

  const campo = <K extends keyof Form>(chave: K, valor: Form[K]) => {
    setForm((f) => ({ ...f, [chave]: valor }))
    const nome = chave === 'fechamento' ? 'dia_fechamento' : chave === 'vencimento' ? 'dia_vencimento' : chave
    setErros((e) => ({ ...e, [nome]: undefined }))
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const locais = validarCartao(form, criando)
    if (limiteBloqueado) delete locais.limite
    if (fechamentoBloqueado) delete locais.dia_fechamento
    // Com o vencimento travado, só a regra "diferente do fechamento" ainda pode falhar.
    if (vencimentoBloqueado && locais.dia_vencimento !== IGUAL_AO_FECHAMENTO) delete locais.dia_vencimento
    setErros(locais)
    setErroGeral(null)
    if (Object.values(locais).some(Boolean)) return

    const corpo: DadosCartao = { nome: form.nome.trim() }
    if (!limiteBloqueado && form.limite !== null) corpo.limite = form.limite
    if (!fechamentoBloqueado) corpo.dia_fechamento = Number(form.fechamento)
    if (!vencimentoBloqueado) corpo.dia_vencimento = Number(form.vencimento)
    if (criando) {
      corpo.banco = form.banco
      if (form.finais.length) corpo.finais = form.finais
    }

    setEnviando(true)
    try {
      await aoSalvar(corpo)
    } catch (erro) {
      const doServidor = errosDoServidor(erro)
      if (Object.keys(doServidor).length) {
        const agrupados: Erros = {}
        for (const [chave, texto] of Object.entries(doServidor)) agrupados[chave.startsWith('finais') ? 'finais' : chave] = texto
        setErros(agrupados)
      } else {
        setErroGeral(mensagemDe(erro))
      }
    } finally {
      setEnviando(false)
    }
  }

  const erro = (chave: string) => erros[chave] && <span className="campo-erro">{erros[chave]}</span>
  const nomeDoBanco = bancos.data?.find((b) => b.slug === (cartao?.banco ?? form.banco))?.nome

  return (
    <Modal titulo={criando ? 'Novo cartão' : `Cartão ${cartao.nome}`} aoFechar={aoFechar} className="cartao-modal">
      <form className="form-cartao" onSubmit={enviar} noValidate>
        {daPluggy && (
          <p className="aviso info">
            <SeloPluggy origem="pluggy" /> Veio do banco: o limite e os dias informados pelo banco só mudam pela conexão.
          </p>
        )}
        {erroGeral && (
          <p className="aviso erro" role="alert">
            {erroGeral}
          </p>
        )}

        <div className="linha-2">
          <label>
            Nome
            <input value={form.nome} onChange={(e) => campo('nome', e.target.value)} maxLength={60} required />
            {erro('nome')}
          </label>
          {criando ? (
            <label>
              Banco
              <select value={form.banco} onChange={(e) => campo('banco', e.target.value)}>
                <option value="">Escolha…</option>
                {bancos.data?.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.nome}
                  </option>
                ))}
              </select>
              {erro('banco')}
            </label>
          ) : (
            <label>
              Banco
              <input value={nomeDoBanco ?? cartao.banco} disabled />
              <span className="form-dica">O banco não muda: para trocar, cadastre outro cartão.</span>
            </label>
          )}
        </div>

        <label>
          Limite
          <CampoDinheiro centavos={form.limite} aoMudar={(v) => campo('limite', v)} disabled={limiteBloqueado} aria-invalid={!!erros.limite} />
          {erro('limite')}
        </label>

        <div className="linha-2">
          <label>
            Dia de fechamento
            <input type="number" min={1} max={31} value={form.fechamento} onChange={(e) => campo('fechamento', e.target.value)} disabled={fechamentoBloqueado} />
            {erro('dia_fechamento')}
            {fechamentoMudou && <span className="form-dica">As compras deste cartão serão remanejadas para a fatura certa.</span>}
          </label>
          <label>
            Dia de vencimento
            <input type="number" min={1} max={31} value={form.vencimento} onChange={(e) => campo('vencimento', e.target.value)} disabled={vencimentoBloqueado} />
            {erro('dia_vencimento')}
          </label>
        </div>

        {criando ? (
          <NumerosDoCartao
            finais={form.finais}
            aoAdicionar={async (f) => campo('finais', [...form.finais, f])}
            aoMudar={async (i, mudanca) => campo('finais', form.finais.map((f, j) => (j === i ? { ...f, ...mudanca } : f)))}
            aoApagar={async (i) => campo('finais', form.finais.filter((_, j) => j !== i))}
          />
        ) : (
          numeros && (
            <NumerosDoCartao
              finais={cartao.finais}
              aoAdicionar={numeros.adicionar}
              aoMudar={(i, mudanca) => numeros.mudar(cartao.finais[i].id, mudanca)}
              aoApagar={(i) => numeros.apagar(cartao.finais[i].id)}
            />
          )
        )}
        {erro('finais')}

        <div className="modal-acoes">
          {aoApagar && (
            <button type="button" className="btn-perigo apagar" onClick={aoApagar} disabled={enviando}>
              Apagar cartão
            </button>
          )}
          <button type="button" className="btn-sec" onClick={aoFechar} disabled={enviando}>
            {criando ? 'Cancelar' : 'Fechar'}
          </button>
          <button className="btn-primario" disabled={enviando}>
            {enviando ? 'Salvando…' : criando ? 'Criar cartão' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
