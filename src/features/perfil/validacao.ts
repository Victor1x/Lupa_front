// Regras P1–P3 da nota 22: as mesmas do back (Password::defaults()), para avisar antes de enviar.
// Só o back sabe se a senha atual está certa.
import type { TrocaDeSenha } from "./api";

export const SENHA_MINIMO = 32;
export const SENHA_MAXIMO = 50;

export type Erros = Partial<Record<keyof TrocaDeSenha, string>>;

export const formVazio = (): TrocaDeSenha => ({
  senha_atual: "",
  password: "",
  password_confirmation: "",
});

/** O que falta na senha nova, ou `null` se ela passa na regra do back. */
export function problemaDaSenha(senha: string): string | null {
  if (senha.length < SENHA_MINIMO || senha.length > SENHA_MAXIMO)
    return `A senha precisa ter de ${SENHA_MINIMO} a ${SENHA_MAXIMO} caracteres.`;
  if (!/[a-z]/.test(senha) || !/[A-Z]/.test(senha))
    return "A senha precisa ter letras maiúsculas e minúsculas.";
  if (!/\d/.test(senha)) return "A senha precisa ter pelo menos um número.";
  if (!/[^A-Za-z0-9]/.test(senha))
    return "A senha precisa ter pelo menos um símbolo.";
  return null;
}

export function validarTroca(form: TrocaDeSenha): Erros {
  const erros: Erros = {};
  if (!form.senha_atual) erros.senha_atual = "Informe a senha atual.";
  const problema = problemaDaSenha(form.password);
  if (problema) erros.password = problema;
  else if (form.password === form.senha_atual)
    erros.password = "A nova senha precisa ser diferente da atual.";
  if (form.password_confirmation !== form.password)
    erros.password_confirmation = "A confirmação não é igual à senha nova.";
  return erros;
}

const GRUPOS = [
  "ABCDEFGHJKLMNPQRSTUVWXYZ",
  "abcdefghijkmnopqrstuvwxyz",
  "23456789",
  "!@#$%&*-_=+?",
];
const TODOS = GRUPOS.join("");

/** Decisão 4: senha de 40 caracteres com `crypto.getRandomValues`, com pelo menos um de cada grupo. */
export function gerarSenhaForte(tamanho = 40): string {
  const sorteio = (n: number) => crypto.getRandomValues(new Uint32Array(n));
  const letras = [...sorteio(tamanho)].map((n, i) => {
    const grupo = i < GRUPOS.length ? GRUPOS[i] : TODOS;
    return grupo[n % grupo.length];
  });
  // Embaralha (Fisher–Yates) para os obrigatórios não ficarem sempre no começo.
  const ordem = sorteio(tamanho);
  for (let i = letras.length - 1; i > 0; i--) {
    const j = ordem[i] % (i + 1);
    [letras[i], letras[j]] = [letras[j], letras[i]];
  }
  return letras.join("");
}
