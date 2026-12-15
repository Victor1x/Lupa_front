import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { ApiError } from '../../lib/api'
import { useAuth } from './contexto'

export function LoginPage() {
  const { sessao, aviso, entrar } = useAuth()
  const navegar = useNavigate()
  const destino = (useLocation().state as { de?: string } | null)?.de ?? '/'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  if (sessao) return <Navigate to={destino} replace />

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    try {
      await entrar(username, password)
      navegar(destino, { replace: true })
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : 'Não foi possível entrar.')
      setPassword('')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="centro">
      <form className="modal login" onSubmit={enviar} aria-labelledby="titulo-login">
        <div className="marca escura" id="titulo-login">
          <span className="logo" aria-hidden="true">🔎</span> Lupa
        </div>
        <p className="sub">Entre com o usuário que o administrador criou para você</p>

        {aviso && !erro && <p className="aviso info">{aviso}</p>}

        <label>
          Usuário
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            autoFocus
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {erro && (
          <p className="neg erro" role="alert">
            {erro}
          </p>
        )}

        <button className="btn-primario" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
        <p className="sub">Não tem conta? Peça ao administrador.</p>
      </form>
    </div>
  )
}
