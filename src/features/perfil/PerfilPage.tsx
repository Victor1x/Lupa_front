import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useAvisos } from "../../lib/avisos";
import { errosDoServidor, mensagemDe } from "../../lib/erros";
import { buscarPerfil, trocarSenha, type TrocaDeSenha } from "./api";
import {
  formVazio,
  gerarSenhaForte,
  SENHA_MAXIMO,
  SENHA_MINIMO,
  validarTroca,
  type Erros,
} from "./validacao";

const PAPEL = { admin: "Administrador", usuario: "Usuário" } as const;

const dataBR = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("pt-BR") : "—";

/** Tela de perfil (nota 22): dados da conta e troca de senha. O "Sair" fica no topo. */
export function PerfilPage() {
  const avisos = useAvisos();
  const perfil = useQuery({ queryKey: ["perfil"], queryFn: buscarPerfil });
  const [form, setForm] = useState<TrocaDeSenha>(formVazio);
  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [mostrar, setMostrar] = useState(false);

  const campo = (chave: keyof TrocaDeSenha, valor: string) => {
    setForm((f) => ({ ...f, [chave]: valor }));
    setErros((e) => ({ ...e, [chave]: undefined }));
  };

  const gerar = () => {
    const senha = gerarSenhaForte();
    setForm((f) => ({ ...f, password: senha, password_confirmation: senha }));
    setErros((e) => ({
      ...e,
      password: undefined,
      password_confirmation: undefined,
    }));
    setMostrar(true); // para a pessoa copiar a senha para o gerenciador
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const locais = validarTroca(form);
    setErros(locais);
    setErroGeral(null);
    if (Object.values(locais).some(Boolean)) return;

    setEnviando(true);
    try {
      await trocarSenha(form);
      setForm(formVazio());
      setMostrar(false);
      avisos.ok(
        "Senha trocada. Os outros aparelhos saíram da conta; este continua.",
      );
    } catch (erro) {
      const doServidor = errosDoServidor(erro);
      if (Object.keys(doServidor).length) setErros(doServidor);
      else setErroGeral(mensagemDe(erro));
    } finally {
      setEnviando(false);
    }
  };

  const erro = (chave: keyof TrocaDeSenha) =>
    erros[chave] && <span className="campo-erro">{erros[chave]}</span>;
  const tipo = mostrar ? "text" : "password";

  return (
    <main className="conteudo perfil">
      <section className="card">
        <h2>Perfil</h2>
        {perfil.isPending && <p className="vazio">Carregando…</p>}
        {perfil.isError && (
          <div className="card-erro" role="alert">
            <p>{mensagemDe(perfil.error)}</p>
            <button
              type="button"
              className="btn-sec"
              onClick={() => perfil.refetch()}
            >
              Tentar de novo
            </button>
          </div>
        )}
        {perfil.data && (
          <dl className="perfil-dados">
            <div>
              <dt>Nome</dt>
              <dd>{perfil.data.name}</dd>
            </div>
            <div>
              <dt>Usuário (login)</dt>
              <dd>{perfil.data.username}</dd>
            </div>
            <div>
              <dt>Papel</dt>
              <dd>{PAPEL[perfil.data.papel]}</dd>
            </div>
            <div>
              <dt>Conta criada em</dt>
              <dd>{dataBR(perfil.data.criado_em)}</dd>
            </div>
          </dl>
        )}
      </section>

      <section className="card">
        <h2>Trocar senha</h2>
        <form className="form-perfil" onSubmit={enviar} noValidate>
          {erroGeral && (
            <p className="aviso erro" role="alert">
              {erroGeral}
            </p>
          )}
          <label>
            Senha atual
            <input
              type="password"
              value={form.senha_atual}
              onChange={(e) => campo("senha_atual", e.target.value)}
              autoComplete="current-password"
              aria-invalid={!!erros.senha_atual}
            />
            {erro("senha_atual")}
          </label>
          <label>
            Senha nova
            <input
              type={tipo}
              value={form.password}
              onChange={(e) => campo("password", e.target.value)}
              autoComplete="new-password"
              maxLength={SENHA_MAXIMO}
              aria-invalid={!!erros.password}
            />
            {erro("password")}
          </label>
          <label>
            Confirmar senha nova
            <input
              type={tipo}
              value={form.password_confirmation}
              onChange={(e) => campo("password_confirmation", e.target.value)}
              autoComplete="new-password"
              maxLength={SENHA_MAXIMO}
              aria-invalid={!!erros.password_confirmation}
            />
            {erro("password_confirmation")}
          </label>
          <span className="form-dica">
            De {SENHA_MINIMO} a {SENHA_MAXIMO} caracteres, com maiúsculas,
            minúsculas, números e símbolos. Use um gerenciador de senhas. Ao
            trocar, os outros aparelhos saem da conta.
          </span>
          <div className="modal-acoes">
            <button
              type="button"
              className="btn-sec"
              onClick={gerar}
              disabled={enviando}
            >
              Gerar senha forte
            </button>
            <button
              type="button"
              className="btn-sec"
              onClick={() => setMostrar((m) => !m)}
              disabled={enviando}
            >
              {mostrar ? "Esconder" : "Mostrar"}
            </button>
            <button className="btn-primario" disabled={enviando}>
              {enviando ? "Trocando…" : "Trocar senha"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
