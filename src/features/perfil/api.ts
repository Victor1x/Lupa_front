import { requisicao } from "../../lib/api";
import type { Papel } from "../auth/tipos";

export type Perfil = {
  id: number;
  name: string;
  username: string;
  papel: Papel;
  ativo: boolean;
  desativado_em: string | null;
  criado_em: string | null;
};

export type TrocaDeSenha = {
  senha_atual: string;
  password: string;
  password_confirmation: string;
};

export const buscarPerfil = async (): Promise<Perfil> =>
  (await requisicao<{ data: Perfil }>("/v1/perfil")).data;

/** `204`: os outros aparelhos saem da conta; este continua. */
export const trocarSenha = (corpo: TrocaDeSenha) =>
  requisicao<void>("/v1/perfil/senha", { method: "PATCH", body: corpo });
