import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './components/AppLayout'
import { AuthProvider } from './features/auth/AuthProvider'
import { LoginPage } from './features/auth/LoginPage'
import { RotaProtegida } from './features/auth/RotaProtegida'
import { PreferenciasProvider } from './features/preferencias/PreferenciasProvider'

// O painel (com o Recharts) só é baixado depois do login: a tela de login abre mais rápido.
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })))
// A tela de conexões traz o widget da Pluggy: também só é baixada quando aberta.
const ConexoesPage = lazy(() => import('./features/conexoes/ConexoesPage').then((m) => ({ default: m.ConexoesPage })))
const UsuariosPage = lazy(() => import('./features/usuarios/UsuariosPage').then((m) => ({ default: m.UsuariosPage })))
const PerfilPage = lazy(() => import('./features/perfil/PerfilPage').then((m) => ({ default: m.PerfilPage })))
const InvestimentosPage = lazy(() =>
  import('./features/investimentos/InvestimentosPage').then((m) => ({ default: m.InvestimentosPage })),
)
const DividasPage = lazy(() => import('./features/dividas/DividasPage').then((m) => ({ default: m.DividasPage })))
const ContasPage = lazy(() => import('./features/contas/ContasPage').then((m) => ({ default: m.ContasPage })))
const CartoesPage = lazy(() => import('./features/cartoes/CartoesPage').then((m) => ({ default: m.CartoesPage })))
const LancamentosPage = lazy(() => import('./features/lancamentos/LancamentosPage').then((m) => ({ default: m.LancamentosPage })))

export function App() {
  return (
    <PreferenciasProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<RotaProtegida />}>
              <Route element={<AppLayout />}>
                <Route
                  index
                  element={
                    <Suspense fallback={<p className="centro">Carregando o painel…</p>}>
                      <DashboardPage />
                    </Suspense>
                  }
                />
                <Route
                  path="lancamentos"
                  element={
                    <Suspense fallback={<p className="centro">Carregando os lançamentos…</p>}>
                      <LancamentosPage />
                    </Suspense>
                  }
                />
                <Route
                  path="perfil"
                  element={
                    <Suspense fallback={<p className="centro">Carregando o perfil…</p>}>
                      <PerfilPage />
                    </Suspense>
                  }
                />
                <Route
                  path="investimentos"
                  element={
                    <Suspense fallback={<p className="centro">Carregando os investimentos…</p>}>
                      <InvestimentosPage />
                    </Suspense>
                  }
                />
                <Route
                  path="dividas"
                  element={
                    <Suspense fallback={<p className="centro">Carregando as dívidas…</p>}>
                      <DividasPage />
                    </Suspense>
                  }
                />
                <Route
                  path="contas"
                  element={
                    <Suspense fallback={<p className="centro">Carregando as contas…</p>}>
                      <ContasPage />
                    </Suspense>
                  }
                />
                <Route
                  path="cartoes"
                  element={
                    <Suspense fallback={<p className="centro">Carregando os cartões…</p>}>
                      <CartoesPage />
                    </Suspense>
                  }
                />
                <Route
                  path="conexoes"
                  element={
                    <Suspense fallback={<p className="centro">Carregando as conexões…</p>}>
                      <ConexoesPage />
                    </Suspense>
                  }
                />
                <Route element={<RotaProtegida soAdmin />}>
                  <Route
                    path="usuarios"
                    element={
                      <Suspense fallback={<p className="centro">Carregando os usuários…</p>}>
                        <UsuariosPage />
                      </Suspense>
                    }
                  />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </PreferenciasProvider>
  )
}
