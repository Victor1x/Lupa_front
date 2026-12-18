import { requisicao } from "../../lib/api";
import type { Paginado } from "../../lib/paginacao";
import type {
  FiltrosUsuarios,
  MudancaUsuario,
  NovoUsuario,
  Usuario,
} from "./tipos";

/** Itens por página (o padrão do back também é 20). */
export const POR_PAGINA = 20;

const dados = async <T>(
  caminho: string,
  opcoes?: Parameters<typeof requisicao>[1],
): Promise<T> => (await requisicao<{ data: T }>(caminho, opcoes)).data;

const query = (filtros: FiltrosUsuarios): string => {
  const params = new URLSearchParams({ per_page: String(POR_PAGINA) });
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== "") params.set(chave, String(valor));
  }
  return `?${params}`;
};

export const listarUsuarios = (filtros: FiltrosUsuarios) =>
  requisicao<Paginado<Usuario>>(`/v1/usuarios${query(filtros)}`);

/** Cadastro (só admin): a rota é a do back que já existia. */
export const criarUsuario = (novo: NovoUsuario) =>
  dados<Usuario>("/v1/auth/cadastro", { method: "POST", body: novo });

/** Desativar ou trocar a senha tira a pessoa de todos os aparelhos (o back apaga os tokens dela). */
export const atualizarUsuario = (id: number, mudanca: MudancaUsuario) =>
  dados<Usuario>(`/v1/usuarios/${id}`, { method: "PATCH", body: mudanca });
