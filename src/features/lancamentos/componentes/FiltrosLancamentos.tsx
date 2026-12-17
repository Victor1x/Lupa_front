import { useEffect, useState } from 'react'
import { rotuloMes } from '../../../lib/datas'
import type { Banco } from '../../dashboard/tipos'
import { ROTULO_NATUREZA } from '../../dashboard/rotulos'
import type { CartaoDaLista, Categoria } from '../tipos'

type Props = {
  valores: Record<'mes' | 'banco' | 'natureza' | 'cartao' | 'categoria' | 'busca', string>
  meses: string[]
  bancos: Banco[]
  cartoes: CartaoDaLista[]
  categorias: Categoria[]
  aoMudar: (chave: keyof Props['valores'], valor: string) => void
}

/** Espera de digitação da busca (decisão 3). */
const ESPERA_BUSCA = 400

export function FiltrosLancamentos({ valores, meses, bancos, cartoes, categorias, aoMudar }: Props) {
  const [busca, setBusca] = useState(valores.busca)
  const [ultimaDaUrl, setUltimaDaUrl] = useState(valores.busca)

  // A URL mudou por fora (voltar do navegador, limpar filtros): mostra a busca dela.
  if (valores.busca !== ultimaDaUrl) {
    setUltimaDaUrl(valores.busca)
    setBusca(valores.busca)
  }

  useEffect(() => {
    const texto = busca.trim()
    // A busca do back aceita de 2 a 50 letras; 1 letra não filtra.
    if (texto === valores.busca || (texto.length === 1)) return
    const espera = setTimeout(() => aoMudar('busca', texto), ESPERA_BUSCA)
    return () => clearTimeout(espera)
  }, [busca, valores.busca, aoMudar])

  return (
    <div className="filtros-lancamentos" role="search">
      <label>
        Mês
        <select value={valores.mes} onChange={(e) => aoMudar('mes', e.target.value)}>
          {meses.map((m) => (
            <option key={m} value={m}>
              {rotuloMes(m)}
            </option>
          ))}
          <option value="todos">Todos os meses</option>
        </select>
      </label>
      <label>
        Banco
        <select value={valores.banco} onChange={(e) => aoMudar('banco', e.target.value)}>
          <option value="">Todos</option>
          {bancos.map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.nome}
            </option>
          ))}
        </select>
      </label>
      <label>
        Natureza
        <select value={valores.natureza} onChange={(e) => aoMudar('natureza', e.target.value)}>
          <option value="">Todas</option>
          {Object.entries(ROTULO_NATUREZA).map(([valor, rotulo]) => (
            <option key={valor} value={valor}>
              {rotulo}
            </option>
          ))}
        </select>
      </label>
      <label>
        Cartão
        <select value={valores.cartao} onChange={(e) => aoMudar('cartao', e.target.value)}>
          <option value="">Todos</option>
          {cartoes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      </label>
      <label>
        Categoria
        <select value={valores.categoria} onChange={(e) => aoMudar('categoria', e.target.value)}>
          <option value="">Todas</option>
          <option value="sem">Sem categoria</option>
          {categorias.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.icone} {c.nome}
            </option>
          ))}
        </select>
      </label>
      <label className="busca">
        Busca
        <input type="search" value={busca} maxLength={50} placeholder="Descrição…" onChange={(e) => setBusca(e.target.value)} />
      </label>
    </div>
  )
}
