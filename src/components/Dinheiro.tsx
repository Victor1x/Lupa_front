import { usePreferencias } from '../features/preferencias/contexto'
import { formatarCentavos } from '../lib/dinheiro'

type Props = {
  centavos: number
  /** Mostra "+" ou "−" na frente (com o valor absoluto): a cor sozinha não basta para quem é daltônico */
  sinal?: 'entrada' | 'saida'
  className?: string
}

/** Único lugar que formata dinheiro na tela: respeita o "ocultar valores". */
export function Dinheiro({ centavos, sinal, className }: Props) {
  const { ocultarValores } = usePreferencias()

  const valor = sinal ? Math.abs(centavos) : centavos
  const texto = ocultarValores ? 'R$ •••••' : formatarCentavos(valor)
  const prefixo = sinal === 'entrada' ? '+ ' : sinal === 'saida' ? '− ' : ''
  const cor = sinal === 'entrada' ? 'pos' : sinal === 'saida' ? 'neg' : ''

  return (
    <span className={['valor-sinal', cor, className].filter(Boolean).join(' ')}>
      {prefixo}
      {texto}
    </span>
  )
}
