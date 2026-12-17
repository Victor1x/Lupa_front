import { useState } from 'react'
import { centavosDe, textoDeCentavos } from '../lib/dinheiro'

type Props = {
  /** Valor em centavos inteiros (`null` = vazio) */
  centavos: number | null
  aoMudar: (centavos: number | null) => void
  /** Aceita valor negativo (ex.: saldo de conta) */
  permitirNegativo?: boolean
  id?: string
  disabled?: boolean
  required?: boolean
  'aria-invalid'?: boolean
}

/** Só o que pode aparecer num valor em reais enquanto se digita. */
const permitido = (texto: string, negativo: boolean) => (negativo ? /^-?[\d.,]*$/ : /^[\d.,]*$/).test(texto)

/**
 * Campo para digitar dinheiro em reais ("1.234,56") que entrega centavos inteiros.
 * Enquanto digita, guarda o texto como está; ao sair do campo, formata.
 */
export function CampoDinheiro({ centavos, aoMudar, permitirNegativo = false, ...resto }: Props) {
  const [texto, setTexto] = useState(centavos === null ? '' : textoDeCentavos(centavos))
  const [ultimo, setUltimo] = useState(centavos)

  // O valor mudou por fora (ex.: o formulário foi limpo): mostra o novo.
  if (centavos !== ultimo) {
    setUltimo(centavos)
    if (centavos !== centavosDe(texto)) setTexto(centavos === null ? '' : textoDeCentavos(centavos))
  }

  return (
    <span className="campo-dinheiro">
      <span aria-hidden="true">R$</span>
      <input
        {...resto}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0,00"
        value={texto}
        onChange={(e) => {
          const novo = e.target.value
          if (!permitido(novo, permitirNegativo)) return
          setTexto(novo)
          const valor = centavosDe(novo)
          setUltimo(valor)
          aoMudar(valor)
        }}
        onBlur={() => {
          const valor = centavosDe(texto)
          setTexto(valor === null ? '' : textoDeCentavos(valor))
        }}
      />
    </span>
  )
}
