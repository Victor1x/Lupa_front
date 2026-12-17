/** Lista paginada do Laravel (lançamentos, dívidas e usuários). */
export type Paginado<T> = {
  data: T[]
  links: { first: string | null; last: string | null; prev: string | null; next: string | null }
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
  }
}

/** Página da URL (`?page=`), sempre um inteiro ≥ 1. */
export const paginaDe = (params: URLSearchParams): number => {
  const pagina = Number(params.get('page'))
  return Number.isInteger(pagina) && pagina >= 1 ? pagina : 1
}
