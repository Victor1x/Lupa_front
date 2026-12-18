// Regras U2–U4 da nota 23: as mesmas do back, para avisar antes de enviar. A palavra final é do back
// (username repetido, por exemplo, só ele sabe).
import { problemaDaSenha } from "../perfil/validacao";
import type { Papel } from "./tipos";

export type FormUsuario = {
  name: string;
  username: string;
  papel: Papel;
  ativo: boolean;
  password: string;
  password_confirmation: string;
};

export type Erros = Partial<Record<keyof FormUsuario, string>>;

export const formVazio = (): FormUsuario => ({
  name: "",
  username: "",
  papel: "usuario",
  ativo: true,
  password: "",
  password_confirmation: "",
});

/** `criando`: no cadastro a senha é obrigatória e o username é digitado; na edição a senha é opcional. */
export function validarUsuario(form: FormUsuario, criando: boolean): Erros {
  const erros: Erros = {};
  const nome = form.name.trim();
  if (!nome) erros.name = "Informe o nome.";
  else if (nome.length > 150)
    erros.name = "O nome pode ter no máximo 150 caracteres.";

  if (criando) {
    const username = form.username.trim();
    if (username.length < 3 || username.length > 50)
      erros.username = "O usuário (login) precisa ter de 3 a 50 caracteres.";
    else if (!/^[a-z0-9._-]+$/.test(username))
      erros.username =
        "O username só pode ter letras minúsculas, números, ponto, hífen e underline.";
  }

  // U3: na edição, senha em branco = não muda.
  if (criando || form.password || form.password_confirmation) {
    const problema = problemaDaSenha(form.password);
    if (problema) erros.password = problema;
    if (form.password_confirmation !== form.password)
      erros.password_confirmation = "A confirmação não é igual à senha.";
  }

  return erros;
}
