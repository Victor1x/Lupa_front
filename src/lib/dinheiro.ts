// Todo valor do app é inteiro em centavos (R$ 12,34 = 1234), para não errar soma com float.
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatarCentavos = (centavos: number): string => brl.format(centavos / 100)

/** "R$ 1,2K" para eixos de gráfico */
export const formatarCurto = (centavos: number): string => {
  const reais = centavos / 100
  return Math.abs(reais) >= 1000
    ? `R$ ${(reais / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}K`
    : `R$ ${Math.round(reais)}`
}

export const somar = <T,>(itens: T[], valor: (item: T) => number): number =>
  itens.reduce((total, item) => total + valor(item), 0)

/** Centavos → texto do campo, sem "R$": 123456 → "1.234,56" */
export const textoDeCentavos = (centavos: number): string =>
  (centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/**
 * Texto digitado em reais → centavos inteiros; `null` se não for um número.
 * "1.234,56" → 123456 · "-10" → -1000 · "10,5" → 1050
 */
export const centavosDe = (texto: string): number | null => {
  const limpo = texto.replace(/\s|R\$/g, '').replace(/\./g, '').replace(',', '.')
  if (!/^-?\d+(\.\d{0,2})?$/.test(limpo)) return null
  return Math.round(Number(limpo) * 100)
}
