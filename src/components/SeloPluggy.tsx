type Props = { origem: 'manual' | 'pluggy' | string }

/** Selo dos dados que vieram do banco pela Pluggy (os campos do banco ficam bloqueados). */
export function SeloPluggy({ origem }: Props) {
  if (origem !== 'pluggy') return null
  return (
    <span className="selo-pluggy" title="Veio do banco pelo Open Finance (Pluggy). Os campos do banco não podem ser editados.">
      via Pluggy
    </span>
  )
}
