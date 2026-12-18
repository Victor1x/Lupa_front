// Formato das respostas e dos pedidos de usuários (UserResource do back). Só admin usa (nota 23).
import type { Papel } from "../auth/tipos";

export type { Papel };

export type Situacao = "ativos" | "desativados" | "todos";

export type Usuario = {
  id: number;
  name: string;
  username: string;
  papel: Papel;
  ativo: boolean;
  desativado_em: string | null;
  criado_em: string | null;
};

export type NovoUsuario = {
  name: string;
  username: string;
  password: string;
  password_confirmation: string;
  papel: Papel;
};

/** `PATCH`: só os campos mandados mudam; `username` não muda. */
export type MudancaUsuario = Partial<{
  name: string;
  papel: Papel;
  ativo: boolean;
  password: string;
  password_confirmation: string;
}>;

export type FiltrosUsuarios = {
  busca?: string;
  situacao?: Situacao;
  page?: number;
};
