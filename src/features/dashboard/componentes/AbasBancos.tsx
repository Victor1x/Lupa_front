import type { Banco } from '../tipos'

type Props = { bancos: Banco[]; ativo: string; aoEscolher: (banco: string) => void }

/** Filtra a página inteira por banco ("Todos juntos" = consolidado). */
export function AbasBancos({ bancos, ativo, aoEscolher }: Props) {
  const gradiente = bancos.length
    ? `conic-gradient(${bancos.map((b, i) => `${b.cor} 0 ${((i + 1) / bancos.length) * 100}%`).join(', ')})`
    : 'var(--borda)'

  return (
    <div className="seletor-banco" role="group" aria-label="Banco">
      <button type="button" className={ativo === 'todos' ? 'ativo' : ''} aria-pressed={ativo === 'todos'} onClick={() => aoEscolher('todos')}>
        <span className="bolinha" style={{ background: gradiente }} /> Todos juntos
      </button>
      {bancos.map((b) => (
        <button key={b.slug} type="button" className={ativo === b.slug ? 'ativo' : ''} aria-pressed={ativo === b.slug} onClick={() => aoEscolher(b.slug)}>
          <span className="bolinha" style={{ background: b.cor }} /> {b.nome}
        </button>
      ))}
    </div>
  )
}
