import { Link, Outlet } from 'react-router'
import { useAuth } from '../features/auth/contexto'
import { usePreferencias } from '../features/preferencias/contexto'
import { AvisosProvider } from './Avisos'

/** Barra escura do topo (igual ao Pindaíba) + a página da rota. */
export function AppLayout() {
  const { sessao, sairDaConta } = useAuth()
  const { escuro, alternarTema, ocultarValores, alternarOcultar } = usePreferencias()
  const usuario = sessao?.usuario

  return (
    <div className="app">
      <header className="topo">
        <div className="marca">
          <Link to="/">
            <span className="logo" aria-hidden="true">🔎</span> Lupa
          </Link>
        </div>
        <div className="topo-acoes">
          {usuario && (
            <span className="usuario">
              {usuario.name}
              <small>@{usuario.username}</small>
            </span>
          )}
          <Link className="icone" to="/lancamentos" title="Lançamentos">
            🧾
          </Link>
          <Link className="icone" to="/investimentos" title="Investimentos">
            📈
          </Link>
          <Link className="icone" to="/dividas" title="Dívidas">
            📉
          </Link>
          <Link className="icone" to="/contas" title="Contas">
            🏛️
          </Link>
          <Link className="icone" to="/cartoes" title="Cartões">
            💳
          </Link>
          <Link className="icone" to="/conexoes" title="Conexões com os bancos">
            🏦
          </Link>
          {usuario?.papel === 'admin' && (
            <Link className="icone" to="/usuarios/novo" title="Cadastrar usuário">
              👤＋
            </Link>
          )}
          <button
            className="icone"
            title={ocultarValores ? 'Mostrar valores' : 'Ocultar valores'}
            aria-pressed={ocultarValores}
            onClick={alternarOcultar}
          >
            {ocultarValores ? '🙈' : '👁️'}
          </button>
          <button className="icone" title={escuro ? 'Tema claro' : 'Tema escuro'} onClick={alternarTema}>
            {escuro ? '☀️' : '🌙'}
          </button>
          <Link className="icone" to="/perfil" title="Perfil">
            👤
          </Link>
          <button className="icone" onClick={() => void sairDaConta()}>
            Sair
          </button>
        </div>
      </header>
      <AvisosProvider>
        <Outlet />
      </AvisosProvider>
    </div>
  )
}
