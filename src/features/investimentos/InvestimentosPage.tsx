import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { Dinheiro } from "../../components/Dinheiro";
import { SeloPluggy } from "../../components/SeloPluggy";
import { chaves } from "../../lib/chaves";
import { mensagemDe } from "../../lib/erros";
import { listarBancos } from "../dashboard/api";
import { percentual } from "../dashboard/rotulos";
import { listarInvestimentos } from "./api";
import { DetalheInvestimento } from "./componentes/DetalheInvestimento";
import type { FiltroSituacao, Investimento, TipoInvestimento } from "./tipos";

const SITUACOES: Record<Exclude<FiltroSituacao, "">, string> = {
  ativo: "Ativos",
  pendente: "Pendentes",
  resgatado: "Resgatados",
  todas: "Todos",
};
const TIPOS: Record<TipoInvestimento, string> = {
  renda_fixa: "Renda fixa",
  fundo: "Fundos",
  acao: "Ações",
  etf: "ETF",
  coe: "COE",
  previdencia: "Previdência",
  outro: "Outros",
};

const ehSituacao = (v: string | null): v is Exclude<FiltroSituacao, ""> =>
  v !== null && v in SITUACOES;
const ehTipo = (v: string | null): v is TipoInvestimento =>
  v !== null && v in TIPOS;

/** I3: valor que o banco não mandou aparece como "—". */
const ouTraco = (centavos: number | null) =>
  centavos === null ? "—" : <Dinheiro centavos={centavos} />;

/** Tela de investimentos (nota 21): só leitura; filtros na URL; totais do back. */
export function InvestimentosPage() {
  const [params, setParams] = useSearchParams();
  const [aberto, setAberto] = useState<Investimento | null>(null);

  const bancos = useQuery({
    queryKey: chaves.bancos,
    queryFn: listarBancos,
    staleTime: Infinity,
  });
  const bancoDe = (slug: string) => bancos.data?.find((b) => b.slug === slug);

  const situacaoUrl = params.get("situacao");
  const tipoUrl = params.get("tipo");
  const bancoUrl = params.get("banco") ?? "";
  // Banco da URL que não existe: ignora, em vez de mandar e receber 404.
  const banco = bancoUrl && bancoDe(bancoUrl) ? bancoUrl : "";
  const filtros = {
    situacao: ehSituacao(situacaoUrl) ? situacaoUrl : undefined,
    tipo: ehTipo(tipoUrl) ? tipoUrl : undefined,
    banco: banco || undefined,
  };

  const mudarFiltro = (chave: "situacao" | "tipo" | "banco", valor: string) =>
    setParams((p) => {
      if (valor) p.set(chave, valor);
      else p.delete(chave);
      return p;
    });

  const lista = useQuery({
    queryKey: chaves.investimentos(filtros),
    queryFn: () => listarInvestimentos(filtros),
    enabled: !bancoUrl || bancos.isSuccess,
    placeholderData: keepPreviousData,
  });
  const totais = lista.data?.totais;
  const itens = lista.data?.data ?? [];

  return (
    <main className="conteudo">
      <section className="card">
        <div className="card-topo">
          <h2>
            Investimentos{" "}
            {lista.data && <span className="contador">· {itens.length}</span>}
          </h2>
          <div className="filtros">
            <select
              value={filtros.situacao ?? ""}
              onChange={(e) => mudarFiltro("situacao", e.target.value)}
              aria-label="Situação"
            >
              <option value="">Ativos e pendentes</option>
              {Object.entries(SITUACOES).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
            <select
              value={filtros.tipo ?? ""}
              onChange={(e) => mudarFiltro("tipo", e.target.value)}
              aria-label="Tipo"
            >
              <option value="">Todos os tipos</option>
              {Object.entries(TIPOS).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
            <select
              value={banco}
              onChange={(e) => mudarFiltro("banco", e.target.value)}
              aria-label="Banco"
            >
              <option value="">Todos os bancos</option>
              {bancos.data?.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        {lista.isPending && <p className="vazio">Carregando…</p>}
        {lista.isError && (
          <div className="card-erro" role="alert">
            <p>{mensagemDe(lista.error)}</p>
            <button
              type="button"
              className="btn-sec"
              onClick={() => lista.refetch()}
            >
              Tentar de novo
            </button>
          </div>
        )}

        {totais && (
          <div className="invest-totais">
            <div>
              <small>Saldo</small>
              <b>
                <Dinheiro centavos={totais.saldo} />
              </b>
            </div>
            <div>
              <small>Valor aplicado</small>
              <b>{ouTraco(totais.valor_aplicado)}</b>
            </div>
            <div>
              <small>Rendimento</small>
              <b
                className={
                  totais.rendimento !== null && totais.rendimento < 0
                    ? "negativo"
                    : undefined
                }
              >
                {ouTraco(totais.rendimento)}
              </b>
            </div>
          </div>
        )}

        {totais && totais.por_tipo.length > 0 && (
          <div className="invest-divisao">
            <div>
              <h3>Por tipo</h3>
              {totais.por_tipo.map((t) => (
                <div key={t.tipo} className="cat-linha">
                  <span>{t.rotulo}</span>
                  <div className="barra">
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(0, t.percentual))}%`,
                      }}
                    />
                  </div>
                  <span>
                    <Dinheiro centavos={t.saldo} /> · {percentual(t.percentual)}
                  </span>
                </div>
              ))}
            </div>
            <div>
              <h3>Por banco</h3>
              {totais.por_banco.map((b) => (
                <div
                  key={b.banco}
                  className="invest-banco"
                  style={{
                    ["--cor" as string]:
                      bancoDe(b.banco)?.cor ?? "var(--borda)",
                  }}
                >
                  <span>{b.nome}</span>
                  <b>
                    <Dinheiro centavos={b.saldo} />
                  </b>
                </div>
              ))}
            </div>
          </div>
        )}

        {lista.data && itens.length === 0 && (
          <p className="vazio">Nenhum investimento encontrado.</p>
        )}

        {itens.length > 0 && (
          <div className="tabela-wrap">
            <table className="invest-tabela">
              <thead>
                <tr>
                  <th>Investimento</th>
                  <th>Tipo</th>
                  <th>Banco</th>
                  <th className="num">Saldo</th>
                  <th className="num">Rendimento</th>
                </tr>
              </thead>
              <tbody>
                {itens.map((i) => (
                  <tr
                    key={i.id}
                    className={
                      i.situacao === "resgatado" ? "resgatado" : undefined
                    }
                    onClick={() => setAberto(i)}
                  >
                    <td>
                      {i.nome}{" "}
                      {i.codigo && i.codigo !== i.nome && (
                        <small>{i.codigo}</small>
                      )}{" "}
                      <SeloPluggy origem={i.origem} />
                    </td>
                    <td>{i.tipo_rotulo}</td>
                    <td>{bancoDe(i.banco)?.nome ?? i.banco}</td>
                    <td className="num">
                      <Dinheiro centavos={i.saldo} />
                    </td>
                    <td className="num">{ouTraco(i.rendimento)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {aberto && (
        <DetalheInvestimento
          investimento={aberto}
          nomeBanco={bancoDe(aberto.banco)?.nome ?? aberto.banco}
          aoFechar={() => setAberto(null)}
        />
      )}
    </main>
  );
}
