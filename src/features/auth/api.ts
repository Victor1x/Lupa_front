import { requisicao } from "../../lib/api";
import type { RespostaToken, Sessao } from "./tipos";

export async function entrar(
  username: string,
  password: string,
): Promise<Sessao> {
  const { data } = await requisicao<RespostaToken>("/v1/auth/login", {
    method: "POST",
    body: { username, password, device_name: "lupa-front" },
    publica: true,
  });

  return { token: data.token, expiraEm: data.expira_em, usuario: data.usuario };
}

/** Apaga o token atual no back (`204`). */
export async function sairNaApi(): Promise<void> {
  await requisicao<void>("/v1/auth/logout", { method: "POST" });
}
