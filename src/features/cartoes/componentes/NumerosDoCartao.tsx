import { useState } from 'react'
import { mensagemDe } from '../../../lib/erros'
import type { DadosFinal, Final } from '../tipos'
import { MAXIMO_NUMEROS, validarFinal } from '../validacao'

type Props = {
  finais: (Final | DadosFinal)[]
  /** Na edição, cada mudança chama a API na hora (decisão 2); na criação, só muda a lista. */
  aoAdicionar: (final: DadosFinal) => Promise<unknown>
  aoMudar: (indice: number, mudanca: Partial<Omit<DadosFinal, 'final'>>) => Promise<unknown>
  aoApagar: (indice: number) => Promise<unknown>
}

const novoVazio = (): DadosFinal => ({ final: '', virtual: false, apelido: null })

/** Os números do cartão (físicos e virtuais): os 4 dígitos não mudam, só "virtual" e o apelido. */
export function NumerosDoCartao({ finais, aoAdicionar, aoMudar, aoApagar }: Props) {
  const [novo, setNovo] = useState<DadosFinal>(novoVazio())
  const [erro, setErro] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [confirmando, setConfirmando] = useState<number | null>(null)
  const [apelidos, setApelidos] = useState<Record<string, string>>({})

  const executar = async (acao: () => Promise<unknown>): Promise<boolean> => {
    setOcupado(true)
    setErro(null)
    try {
      await acao()
      return true
    } catch (e) {
      setErro(mensagemDe(e))
      return false
    } finally {
      setOcupado(false)
    }
  }

  const adicionar = async () => {
    const corpo = { ...novo, apelido: novo.apelido?.trim() || null }
    const problema = validarFinal(corpo, finais.map((f) => f.final))
    if (problema) {
      setErro(problema)
      return
    }
    if (await executar(() => aoAdicionar(corpo))) setNovo(novoVazio())
  }

  // Apelido digitado fica guardado pelos 4 dígitos (não mudam), até sair do campo.
  const salvarApelido = (indice: number) => {
    const f = finais[indice]
    const texto = apelidos[f.final]
    if (texto === undefined || texto.trim() === (f.apelido ?? '')) return
    if (texto.trim().length > 40) {
      setErro('O apelido pode ter no máximo 40 caracteres.')
      return
    }
    void executar(() => aoMudar(indice, { apelido: texto.trim() || null }))
  }

  const apagar = async (indice: number) => {
    if (await executar(() => aoApagar(indice))) setConfirmando(null)
  }

  return (
    <fieldset className="numeros" disabled={ocupado}>
      <legend>
        Números do cartão ({finais.length} de {MAXIMO_NUMEROS})
      </legend>
      {erro && (
        <p className="campo-erro" role="alert">
          {erro}
        </p>
      )}

      {finais.map((f, i) => (
        <div key={f.final} className="numero-linha">
          <span className="numero">•••• {f.final}</span>
          <label className="check">
            <input type="checkbox" checked={f.virtual} onChange={(e) => void executar(() => aoMudar(i, { virtual: e.target.checked }))} />
            virtual
          </label>
          <input
            aria-label={`Apelido do número ${f.final}`}
            placeholder="Apelido"
            maxLength={40}
            value={apelidos[f.final] ?? f.apelido ?? ''}
            onChange={(e) => setApelidos((a) => ({ ...a, [f.final]: e.target.value }))}
            onBlur={() => salvarApelido(i)}
          />
          {confirmando === i ? (
            <span className="confirma">
              <button type="button" className="btn-perigo" onClick={() => void apagar(i)}>
                Apagar
              </button>
              <button type="button" className="btn-sec" onClick={() => setConfirmando(null)}>
                Não
              </button>
            </span>
          ) : (
            <button type="button" className="link" aria-label={`Apagar o número ${f.final}`} onClick={() => setConfirmando(i)}>
              ✕
            </button>
          )}
        </div>
      ))}

      {finais.length < MAXIMO_NUMEROS && (
        <div className="numero-linha novo">
          <input
            aria-label="Últimos 4 dígitos"
            placeholder="1234"
            inputMode="numeric"
            maxLength={4}
            value={novo.final}
            onChange={(e) => setNovo((n) => ({ ...n, final: e.target.value.replace(/\D/g, '') }))}
          />
          <label className="check">
            <input type="checkbox" checked={novo.virtual} onChange={(e) => setNovo((n) => ({ ...n, virtual: e.target.checked }))} />
            virtual
          </label>
          <input
            aria-label="Apelido do número novo"
            placeholder="Apelido (opcional)"
            maxLength={40}
            value={novo.apelido ?? ''}
            onChange={(e) => setNovo((n) => ({ ...n, apelido: e.target.value }))}
          />
          <button type="button" className="btn-sec" onClick={() => void adicionar()}>
            Adicionar
          </button>
        </div>
      )}
    </fieldset>
  )
}
