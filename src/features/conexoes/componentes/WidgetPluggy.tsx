import { PluggyConnect } from 'react-pluggy-connect'

type Props = {
  connectToken: string
  /** Id do item na Pluggy, para reconectar uma conexão existente */
  itemParaAtualizar?: string
  aoConcluir: (itemId: string) => void
  aoFalhar: (mensagem: string) => void
  aoFechar: () => void
}

/** Banco de teste da Pluggy ("Pluggy Bank") só no desenvolvimento (decisão 5). */
const COM_SANDBOX = import.meta.env.VITE_PLUGGY_SANDBOX === 'true'

/**
 * O widget da Pluggy. As credenciais do banco são digitadas nele e vão direto para a Pluggy:
 * o Lupa nunca as vê. O connect token não é guardado em lugar nenhum.
 */
export function WidgetPluggy({ connectToken, itemParaAtualizar, aoConcluir, aoFalhar, aoFechar }: Props) {
  return (
    <PluggyConnect
      connectToken={connectToken}
      includeSandbox={COM_SANDBOX}
      updateItem={itemParaAtualizar}
      onSuccess={({ item }: { item: { id: string } }) => aoConcluir(item.id)}
      onError={({ message }: { message: string }) => aoFalhar(message)}
      onClose={aoFechar}
    />
  )
}
