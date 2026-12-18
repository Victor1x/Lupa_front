// Formato das respostas de investimentos (valores em CENTAVOS). A tela só lê (nota 21).

export type TipoInvestimento =
  "renda_fixa" | "fundo" | "acao" | "etf" | "coe" | "previdencia" | "outro";
export type SituacaoInvestimento = "ativo" | "pendente" | "resgatado";
/** Filtro de situação; vazio = padrão do back (ativos e pendentes). */
export type FiltroSituacao = "" | SituacaoInvestimento | "todas";

export type Investimento = {
  id: number;
  nome: string;
  tipo: TipoInvestimento;
  tipo_rotulo: string;
  subtipo: string | null;
  codigo: string | null;
  banco: string;
  saldo: number;
  valor_aplicado: number | null;
  rendimento: number | null;
  disponivel_resgate: number | null;
  impostos: number | null;
  indexador: string | null;
  /** Percentual (ex.: 110 = 110% do CDI) */
  taxa: number | null;
  taxa_fixa_anual: number | null;
  rentabilidade_12m: number | null;
  vencimento: string | null;
  data_aplicacao: string | null;
  situacao: SituacaoInvestimento;
  instituicao: string | null;
  origem: "manual" | "pluggy";
  conexao_id: number | null;
  cotado_em: string | null;
};

/** Somas do back (sem os resgatados); `null` quando nenhum investimento da lista tem o valor. */
export type TotaisInvestimentos = {
  saldo: number;
  valor_aplicado: number | null;
  rendimento: number | null;
  por_tipo: {
    tipo: TipoInvestimento;
    rotulo: string;
    saldo: number;
    percentual: number;
  }[];
  por_banco: { banco: string; nome: string; saldo: number }[];
};

export type ListaInvestimentos = {
  data: Investimento[];
  totais: TotaisInvestimentos;
};

export type FiltrosInvestimentos = {
  banco?: string;
  tipo?: TipoInvestimento;
  situacao?: SituacaoInvestimento | "todas";
};
