import { useState, type FormEvent } from "react";
import { Modal } from "../../../components/Modal";
import { errosDoServidor, mensagemDe } from "../../../lib/erros";
import {
  gerarSenhaForte,
  SENHA_MAXIMO,
  SENHA_MINIMO,
} from "../../perfil/validacao";
import type { MudancaUsuario, NovoUsuario, Usuario } from "../tipos";
import {
  validarUsuario,
  type Erros,
  type FormUsuario as Form,
} from "../validacao";

type Props = {
  /** `null` = usuário novo */
  usuario: Usuario | null;
  /** É você mesmo: "ativo" e "papel" ficam bloqueados (U4) */
  ehVoce: boolean;
  inicial: Form;
  aoCriar: (novo: NovoUsuario) => Promise<unknown>;
  aoAtualizar: (mudanca: MudancaUsuario, mensagem: string) => Promise<unknown>;
  aoFechar: () => void;
};

/** Janela de criar e editar usuário (decisões 2 e 3). */
export function FormUsuario({
  usuario,
  ehVoce,
  inicial,
  aoCriar,
  aoAtualizar,
  aoFechar,
}: Props) {
  const [form, setForm] = useState<Form>(inicial);
  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [mostrar, setMostrar] = useState(false);

  const criando = usuario === null;

  const campo = <K extends keyof Form>(chave: K, valor: Form[K]) => {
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
    setMostrar(true); // para copiar e passar à pessoa por um canal seguro
  };

  /** Só o que mudou vai no `PATCH`. */
  const mudanca = (): MudancaUsuario => {
    if (!usuario) return {};
    const m: MudancaUsuario = {};
    if (form.name.trim() !== usuario.name) m.name = form.name.trim();
    if (!ehVoce && form.papel !== usuario.papel) m.papel = form.papel;
    if (!ehVoce && form.ativo !== usuario.ativo) m.ativo = form.ativo;
    if (form.password) {
      m.password = form.password;
      m.password_confirmation = form.password_confirmation;
    }
    return m;
  };

  /** U5: desativar ou trocar a senha tira a pessoa de todos os aparelhos. */
  const mensagemDaMudanca = (m: MudancaUsuario): string => {
    if (m.ativo === false)
      return `${usuario?.name} foi desativado e saiu de todos os aparelhos.`;
    if (m.password)
      return `Senha nova definida. ${usuario?.name} saiu de todos os aparelhos; passe a senha por um canal seguro.`;
    if (m.ativo === true) return `${usuario?.name} foi reativado.`;
    return "Usuário atualizado.";
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const locais = validarUsuario(form, criando);
    setErros(locais);
    setErroGeral(null);
    if (Object.values(locais).some(Boolean)) return;

    const m = mudanca();
    if (!criando && Object.keys(m).length === 0) {
      aoFechar();
      return;
    }

    setEnviando(true);
    try {
      if (criando) {
        await aoCriar({
          name: form.name.trim(),
          username: form.username.trim(),
          papel: form.papel,
          password: form.password,
          password_confirmation: form.password_confirmation,
        });
      } else {
        await aoAtualizar(m, mensagemDaMudanca(m));
      }
    } catch (erro) {
      const doServidor = errosDoServidor(erro);
      if (Object.keys(doServidor).length) setErros(doServidor);
      else setErroGeral(mensagemDe(erro));
    } finally {
      setEnviando(false);
    }
  };

  const erro = (chave: keyof Form) =>
    erros[chave] && <span className="campo-erro">{erros[chave]}</span>;
  const tipo = mostrar ? "text" : "password";
  const desativando = !criando && usuario.ativo && !form.ativo;

  return (
    <Modal
      titulo={criando ? "Novo usuário" : usuario.name}
      aoFechar={aoFechar}
      className="usuario-modal"
    >
      <form className="form-usuario" onSubmit={enviar} noValidate>
        {erroGeral && (
          <p className="aviso erro" role="alert">
            {erroGeral}
          </p>
        )}

        <label>
          Nome
          <input
            value={form.name}
            onChange={(e) => campo("name", e.target.value)}
            maxLength={150}
            aria-invalid={!!erros.name}
          />
          {erro("name")}
        </label>

        <label>
          Usuário (login)
          {criando ? (
            <>
              <input
                value={form.username}
                onChange={(e) =>
                  campo("username", e.target.value.toLowerCase())
                }
                autoCapitalize="none"
                spellCheck={false}
                maxLength={50}
                aria-invalid={!!erros.username}
              />
              <span className="form-dica">
                3 a 50 caracteres: letras minúsculas, números, ponto, hífen e
                underline. Não muda depois.
              </span>
            </>
          ) : (
            <input value={form.username} disabled />
          )}
          {erro("username")}
        </label>

        <div className="linha-2">
          <div>
            <span className="form-dica">Papel</span>
            <div
              className="seg"
              role="group"
              aria-label="Papel"
              style={{ gridTemplateColumns: "1fr 1fr", marginTop: 6 }}
            >
              {(["usuario", "admin"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={form.papel === p ? "ativo" : ""}
                  aria-pressed={form.papel === p}
                  onClick={() => campo("papel", p)}
                  disabled={ehVoce}
                >
                  {p === "usuario" ? "Usuário" : "Administrador"}
                </button>
              ))}
            </div>
            {erro("papel")}
          </div>
          {!criando && (
            <label className="linha-check">
              <input
                type="checkbox"
                checked={form.ativo}
                onChange={(e) => campo("ativo", e.target.checked)}
                disabled={ehVoce}
              />
              Ativo (pode entrar no Lupa)
              {erro("ativo")}
            </label>
          )}
        </div>
        {ehVoce && (
          <span className="form-dica">
            É você: não dá para se desativar nem tirar o próprio papel de
            administrador.
          </span>
        )}
        {desativando && (
          <p className="aviso info">
            Ao desativar, {usuario.name} sai de todos os aparelhos e não
            consegue mais entrar.
          </p>
        )}

        <fieldset className="senha-usuario">
          <legend>{criando ? "Senha" : "Definir senha nova (opcional)"}</legend>
          <div className="linha-2">
            <label>
              {criando ? "Senha" : "Senha nova"}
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
              Confirmar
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
          </div>
          <span className="form-dica">
            De {SENHA_MINIMO} a {SENHA_MAXIMO} caracteres, com maiúsculas,
            minúsculas, números e símbolos.
            {!criando && " Ao definir, a pessoa sai de todos os aparelhos."}
          </span>
          <div className="linha-botoes">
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
              onClick={() => setMostrar((v) => !v)}
              disabled={enviando}
            >
              {mostrar ? "Esconder" : "Mostrar"}
            </button>
          </div>
        </fieldset>

        <div className="modal-acoes">
          <button
            type="button"
            className="btn-sec"
            onClick={aoFechar}
            disabled={enviando}
          >
            Cancelar
          </button>
          <button className="btn-primario" disabled={enviando}>
            {enviando ? "Salvando…" : criando ? "Cadastrar" : "Salvar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
