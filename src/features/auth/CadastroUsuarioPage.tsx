import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../../lib/api'
import { cadastrarUsuario } from './api'
import { useAuth } from './contexto'
import type { NovoUsuario, Usuario } from './tipos'

const VAZIO: NovoUsuario = { name: '', username: '', password: '', password_confirmation: '', papel: 'usuario' }

/** Só admin chega aqui (RotaProtegida soAdmin). O back confere de novo pela UserPolicy. */
export function CadastroUsuarioPage() {
  const { sessao } = useAuth()
  const [form, setForm] = useState<NovoUsuario>(VAZIO)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<ApiError | null>(null)
  const [criado, setCriado] = useState<Usuario | null>(null)

  const campo = <K extends keyof NovoUsuario>(nome: K, valor: NovoUsuario[K]) => setForm((f) => ({ ...f, [nome]: valor }))
  const erroDe = (nome: keyof NovoUsuario) => erro?.erroDe(nome)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (!sessao) return
    setEnviando(true)
    setErro(null)
    try {
      setCriado(await cadastrarUsuario(sessao.token, form))
      setForm(VAZIO)
    } catch (err) {
      setErro(err instanceof ApiError ? err : new ApiError(0, 'Não foi possível cadastrar.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="conteudo">
      <form className="card modal cartao-form" onSubmit={enviar} aria-labelledby="titulo-cadastro" noValidate>
        <div className="card-topo">
          <h2 id="titulo-cadastro">Novo usuário</h2>
          <Link to="/" className="tag">
            ← Voltar ao painel
          </Link>
        </div>

        {criado && (
          <p className="aviso ok" role="status" onClick={() => setCriado(null)}>
            Usuário <b>{criado.username}</b> criado como {criado.papel === 'admin' ? 'administrador' : 'usuário'}. Passe a senha
            para ele por um canal seguro. ✕
          </p>
        )}
        {erro && erro.status !== 422 && (
          <p className="aviso erro" role="alert">
            {erro.message}
          </p>
        )}

        <label>
          Nome
          <input value={form.name} onChange={(e) => campo('name', e.target.value)} required maxLength={150} />
          {erroDe('name') && <span className="campo-erro">{erroDe('name')}</span>}
        </label>

        <label>
          Usuário (login)
          <input
            value={form.username}
            onChange={(e) => campo('username', e.target.value.toLowerCase())}
            autoCapitalize="none"
            spellCheck={false}
            required
            minLength={3}
            maxLength={50}
          />
          <span className="form-dica">3 a 50 caracteres: letras minúsculas, números, ponto, hífen e underline.</span>
          {erroDe('username') && <span className="campo-erro">{erroDe('username')}</span>}
        </label>

        <div className="linha-2">
          <label>
            Senha
            <input
              type="password"
              value={form.password}
              onChange={(e) => campo('password', e.target.value)}
              autoComplete="new-password"
              required
            />
          </label>
          <label>
            Confirmar senha
            <input
              type="password"
              value={form.password_confirmation}
              onChange={(e) => campo('password_confirmation', e.target.value)}
              autoComplete="new-password"
              required
            />
          </label>
        </div>
        <span className="form-dica">
          De 32 a 50 caracteres, com maiúsculas, minúsculas, números e símbolos. Use um gerenciador de senhas.
        </span>
        {erroDe('password') && <span className="campo-erro">{erroDe('password')}</span>}

        <div>
          <span className="form-dica">Papel</span>
          <div className="seg" role="group" aria-label="Papel" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 6 }}>
            {(['usuario', 'admin'] as const).map((p) => (
              <button
                key={p}
                type="button"
                className={form.papel === p ? 'ativo' : ''}
                aria-pressed={form.papel === p}
                onClick={() => campo('papel', p)}
              >
                {p === 'usuario' ? 'Usuário' : 'Administrador'}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-acoes">
          <button className="btn-primario" disabled={enviando}>
            {enviando ? 'Cadastrando…' : 'Cadastrar'}
          </button>
        </div>
      </form>
    </main>
  )
}
