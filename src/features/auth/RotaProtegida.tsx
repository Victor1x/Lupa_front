import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './contexto'

/** Sem sessão → login (guardando para onde ia). Com `soAdmin`, usuário comum volta ao painel. */
export function RotaProtegida({ soAdmin = false }: { soAdmin?: boolean }) {
  const { sessao } = useAuth()
  const local = useLocation()

  if (!sessao) return <Navigate to="/login" replace state={{ de: local.pathname + local.search }} />
  if (soAdmin && sessao.usuario.papel !== 'admin') return <Navigate to="/" replace />

  return <Outlet />
}
