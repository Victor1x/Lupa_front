import { requisicao } from "../../lib/api";
import type { FiltrosInvestimentos, ListaInvestimentos } from "./tipos";

const query = (filtros: FiltrosInvestimentos): string => {
  const params = new URLSearchParams();
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor) params.set(chave, String(valor));
  }
  const texto = params.toString();
  return texto ? `?${texto}` : "";
};

/** Lista inteira (por saldo) com os totais que o back calcula. */
export const listarInvestimentos = (filtros: FiltrosInvestimentos) =>
  requisicao<ListaInvestimentos>(`/v1/investimentos${query(filtros)}`);
