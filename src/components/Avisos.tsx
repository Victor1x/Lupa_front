import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { AvisosContexto, type Aviso } from '../lib/avisos'
import { mensagemDe } from '../lib/erros'

/** Tempo na tela: erro fica mais, para dar tempo de ler. */
const DURACAO = { erro: 8000, ok: 4000 }
/** Mais que isso, os mais antigos saem. */
const MAXIMO = 3

/** Avisos globais (erro e sucesso) no canto da tela; somem sozinhos ou com um clique. */
export function AvisosProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])
  const proximo = useRef(1)

  const fechar = useCallback((id: number) => setAvisos((atuais) => atuais.filter((a) => a.id !== id)), [])

  const mostrar = useCallback(
    (texto: string, tipo: Aviso['tipo']) => {
      const id = proximo.current++
      setAvisos((atuais) => [...atuais.filter((a) => a.texto !== texto), { id, texto, tipo }].slice(-MAXIMO))
      setTimeout(() => fechar(id), DURACAO[tipo])
    },
    [fechar],
  )

  const valor = useMemo(
    () => ({ erro: (erro: unknown) => mostrar(typeof erro === 'string' ? erro : mensagemDe(erro), 'erro'), ok: (texto: string) => mostrar(texto, 'ok') }),
    [mostrar],
  )

  return (
    <AvisosContexto.Provider value={valor}>
      {children}
      <div className="avisos" aria-live="polite">
        {avisos.map((aviso) => (
          <p
            key={aviso.id}
            className={aviso.tipo === 'ok' ? 'aviso ok' : 'aviso'}
            role={aviso.tipo === 'erro' ? 'alert' : 'status'}
            title="Fechar"
            onClick={() => fechar(aviso.id)}
          >
            {aviso.texto}
          </p>
        ))}
      </div>
    </AvisosContexto.Provider>
  )
}
