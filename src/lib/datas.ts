const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

const doisDigitos = (n: number) => String(n).padStart(2, '0')

/** Data local (não UTC) no formato AAAA-MM-DD */
export const isoDe = (d: Date): string => `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`

export const hojeISO = (): string => isoDe(new Date())

/** '2026-12-05' → '2026-12' */
export const mesDe = (data: string): string => data.slice(0, 7)

/** '2026-12' → 'dez/26' */
export const rotuloMes = (mes: string): string => `${MESES[Number(mes.slice(5, 7)) - 1]}/${mes.slice(2, 4)}`

/** '2026-12-05' → '05/12/2026' */
export const dataBR = (data: string): string => data.split('-').reverse().join('/')

/** Soma meses a 'AAAA-MM' */
export const somarMeses = (mes: string, quantos: number): string => {
  const d = new Date(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)) - 1 + quantos, 1)
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}`
}

/** Os últimos N meses até `ate` (inclusive), do mais antigo ao mais novo */
export const ultimosMeses = (ate: string, n: number): string[] =>
  Array.from({ length: n }, (_, i) => somarMeses(ate, i - n + 1))
