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
