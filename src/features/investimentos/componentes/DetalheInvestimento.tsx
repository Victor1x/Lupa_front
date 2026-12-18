import type { ReactNode } from "react";
import { Dinheiro } from "../../../components/Dinheiro";
import { Modal } from "../../../components/Modal";
import { SeloPluggy } from "../../../components/SeloPluggy";
import { dataBR } from "../../../lib/datas";
import { percentual } from "../../dashboard/rotulos";
import type { Investimento } from "../tipos";

const SITUACAO: Record<Investimento["situacao"], string> = {
  ativo: "Ativo",
  pendente: "Pendente",
  resgatado: "Resgatado",
};

type Props = {
  investimento: Investimento;
  nomeBanco: string;
  aoFechar: () => void;
};

/** Detalhe só de leitura (decisão 2): mostra só os campos que vieram preenchidos (I3). */
export function DetalheInvestimento({
  investimento: i,
  nomeBanco,
  aoFechar,
}: Props) {
  const dinheiro = (v: number | null) =>
    v === null ? null : <Dinheiro centavos={v} />;
  const pct = (v: number | null) => (v === null ? null : percentual(v));
  const data = (v: string | null) => (v === null ? null : dataBR(v));

  const linhas: [string, ReactNode][] = [
    ["Tipo", i.subtipo ? `${i.tipo_rotulo} (${i.subtipo})` : i.tipo_rotulo],
    ["Código", i.codigo],
    ["Banco", nomeBanco],
    ["Instituição", i.instituicao],
    ["Situação", SITUACAO[i.situacao]],
    ["Saldo", dinheiro(i.saldo)],
    ["Valor aplicado", dinheiro(i.valor_aplicado)],
    ["Rendimento", dinheiro(i.rendimento)],
    ["Disponível para resgate", dinheiro(i.disponivel_resgate)],
    ["Impostos", dinheiro(i.impostos)],
    ["Indexador", i.indexador],
    ["Taxa", pct(i.taxa)],
    ["Taxa fixa ao ano", pct(i.taxa_fixa_anual)],
    ["Rentabilidade em 12 meses", pct(i.rentabilidade_12m)],
    ["Data da aplicação", data(i.data_aplicacao)],
    ["Vencimento", data(i.vencimento)],
    ["Cotado em", data(i.cotado_em)],
  ];

  return (
    <Modal titulo={i.nome} aoFechar={aoFechar}>
      <p>
        <SeloPluggy origem={i.origem} />
      </p>
      <dl className="detalhe-invest">
        {linhas
          .filter(([, valor]) => valor !== null && valor !== "")
          .map(([rotulo, valor]) => (
            <div key={rotulo}>
              <dt>{rotulo}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
      </dl>
      <div className="modal-acoes">
        <button type="button" className="btn-sec" onClick={aoFechar}>
          Fechar
        </button>
      </div>
    </Modal>
  );
}
