import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Paginacao } from "../../components/Paginacao";
import { useAvisos } from "../../lib/avisos";
import { aposMudar, chaves } from "../../lib/chaves";
import { mensagemDe } from "../../lib/erros";
import { paginaDe } from "../../lib/paginacao";
import { useAuth } from "../auth/contexto";
import { atualizarUsuario, criarUsuario, listarUsuarios } from "./api";
import { FormUsuario } from "./componentes/FormUsuario";
import type { MudancaUsuario, NovoUsuario, Situacao, Usuario } from "./tipos";
import { formVazio, type FormUsuario as Form } from "./validacao";

type Aberto = { tipo: "novo" } | { tipo: "editar"; usuario: Usuario };

const SITUACOES: Record<Situacao, string> = {
  ativos: "Ativos",
  desativados: "Desativados",
  todos: "Todos",
};
const SITUACAO_PADRAO: Situacao = "ativos";
const PAPEL = { admin: "Administrador", usuario: "Usuário" } as const;
/** Espera de digitação da busca (o mesmo da tela de lançamentos). */
const ESPERA_BUSCA = 400;

const ehSituacao = (v: string | null): v is Situacao =>
  v !== null && v in SITUACOES;
const dataBR = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("pt-BR") : "—";

const formDe = (u: Usuario): Form => ({
  name: u.name,
  username: u.username,
  papel: u.papel,
  ativo: u.ativo,
  password: "",
  password_confirmation: "",
});

/** Tela de usuários (nota 23, só admin): busca, situação e página na URL; criar e editar numa janela. */
export function UsuariosPage() {
  const [params, setParams] = useSearchParams();
  const cache = useQueryClient();
  const avisos = useAvisos();
  const { sessao } = useAuth();
  const [aberto, setAberto] = useState<Aberto | null>(null);

  const situacaoUrl = params.get("situacao");
  const situacao: Situacao = ehSituacao(situacaoUrl)
    ? situacaoUrl
    : SITUACAO_PADRAO;
  const buscaUrl = params.get("busca") ?? "";
  const filtros = {
    situacao,
    busca: buscaUrl || undefined,
    page: paginaDe(params),
  };

  const mudarFiltro = (chave: "situacao" | "busca", valor: string) =>
    setParams((p) => {
      const padrao = chave === "situacao" ? SITUACAO_PADRAO : "";
      if (valor === padrao) p.delete(chave);
      else p.set(chave, valor);
      p.delete("page"); // filtro novo volta para a primeira página
      return p;
    });

  // Busca com espera de digitação; o back aceita de 2 a 50 letras (1 letra não filtra).
  const [busca, setBusca] = useState(buscaUrl);
  const [ultimaDaUrl, setUltimaDaUrl] = useState(buscaUrl);
  if (buscaUrl !== ultimaDaUrl) {
    setUltimaDaUrl(buscaUrl);
    setBusca(buscaUrl);
  }
  useEffect(() => {
    const texto = busca.trim();
    if (texto === buscaUrl || texto.length === 1) return;
    const espera = setTimeout(() => mudarFiltro("busca", texto), ESPERA_BUSCA);
    return () => clearTimeout(espera);
  });

  const lista = useQuery({
    queryKey: chaves.usuarios(filtros),
    queryFn: () => listarUsuarios(filtros),
    placeholderData: keepPreviousData,
  });

  const recarregar = () => aposMudar(cache, "usuario");

  const criar = async (novo: NovoUsuario) => {
    const criado = await criarUsuario(novo);
    avisos.ok(
      `Usuário ${criado.username} criado como ${PAPEL[criado.papel].toLowerCase()}. Passe a senha por um canal seguro.`,
    );
    setAberto(null);
    await recarregar();
  };

  const atualizar = async (mudanca: MudancaUsuario, mensagem: string) => {
    if (aberto?.tipo !== "editar") return;
    await atualizarUsuario(aberto.usuario.id, mudanca);
    avisos.ok(mensagem);
    setAberto(null);
    await recarregar();
  };

  return (
    <main className="conteudo">
      <section className="card">
        <div className="card-topo">
          <h2>
            Usuários{" "}
            {lista.data && (
              <span className="contador">· {lista.data.meta.total}</span>
            )}
          </h2>
          <div className="filtros" role="search">
            <input
              type="search"
              placeholder="Buscar nome ou login"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              maxLength={50}
              aria-label="Buscar"
            />
            <select
              value={situacao}
              onChange={(e) => mudarFiltro("situacao", e.target.value)}
              aria-label="Situação"
            >
              {Object.entries(SITUACOES).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-primario"
              onClick={() => setAberto({ tipo: "novo" })}
            >
              + Novo usuário
            </button>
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
        {lista.data?.data.length === 0 && (
          <p className="vazio">Nenhum usuário encontrado.</p>
        )}

        {lista.data && lista.data.data.length > 0 && (
          <div className="tabela-wrap">
            <table className="usuarios-tabela">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Login</th>
                  <th>Papel</th>
                  <th>Situação</th>
                  <th>Criado em</th>
                </tr>
              </thead>
              <tbody>
                {lista.data.data.map((u) => (
                  <tr
                    key={u.id}
                    className={u.ativo ? undefined : "desativado"}
                    onClick={() => setAberto({ tipo: "editar", usuario: u })}
                  >
                    <td>
                      {u.name}{" "}
                      {u.id === sessao?.usuario.id && <small>(você)</small>}
                    </td>
                    <td>{u.username}</td>
                    <td>{PAPEL[u.papel]}</td>
                    <td>
                      {u.ativo
                        ? "Ativo"
                        : `Desativado desde ${dataBR(u.desativado_em)}`}
                    </td>
                    <td>{dataBR(u.criado_em)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {lista.data && <Paginacao meta={lista.data.meta} />}
      </section>

      {aberto && (
        <FormUsuario
          key={aberto.tipo === "editar" ? aberto.usuario.id : "novo"}
          usuario={aberto.tipo === "editar" ? aberto.usuario : null}
          ehVoce={
            aberto.tipo === "editar" && aberto.usuario.id === sessao?.usuario.id
          }
          inicial={
            aberto.tipo === "editar" ? formDe(aberto.usuario) : formVazio()
          }
          aoCriar={criar}
          aoAtualizar={atualizar}
          aoFechar={() => setAberto(null)}
        />
      )}
    </main>
  );
}
