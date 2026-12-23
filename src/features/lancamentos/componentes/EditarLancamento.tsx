import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ConfirmarExclusao } from '../../../components/ConfirmarExclusao'
import { Modal } from '../../../components/Modal'
import { useAvisos } from '../../../lib/avisos'
import { aposMudar, chaves } from '../../../lib/chaves'
import { dataBR, rotuloMes } from '../../../lib/datas'
import { mensagemDe } from '../../../lib/erros'
import { apagarLancamento, apagarParcelamento, atualizarLancamento, atualizarParcelamento, buscarParcelamento } from '../api'
import { formDoLancamento, formDoParcelamento } from '../formularios'
import type { DadosLancamento, Lancamento } from '../tipos'
import { FormLancamento } from './FormLancamento'

type Props = { lancamento: Lancamento; aoFechar: () => void }

/**
 * A mesma edição da tela de lançamentos, para abrir de outras telas (painel, decisão 4 da 25).
 * Parcela abre a compra inteira; apagar pede confirmação.
 */
export function EditarLancamento({ lancamento, aoFechar }: Props) {
  const cache = useQueryClient()
  const avisos = useAvisos()
  const [excluindo, setExcluindo] = useState(false)
  const uuid = lancamento.parcelamento?.id ?? null
  const compra = useQuery({ queryKey: chaves.parcelamento(uuid ?? ''), queryFn: () => buscarParcelamento(uuid ?? ''), enabled: uuid !== null })
  const daPluggy = lancamento.origem === 'pluggy'

  const depois = async (texto: string) => {
    avisos.ok(texto)
    await aposMudar(cache, 'lancamento')
    aoFechar()
  }

  if (uuid !== null && !compra.data) {
    return (
      <Modal titulo="Compra parcelada" aoFechar={aoFechar}>
        {compra.isError ? (
          <p className="aviso erro" role="alert">
            {mensagemDe(compra.error)}
          </p>
        ) : (
          <p className="vazio">Carregando…</p>
        )}
      </Modal>
    )
  }

  if (excluindo) {
    return (
      <ConfirmarExclusao
        texto={
          compra.data
            ? `As ${compra.data.parcelas} parcelas desta compra saem da lista, do painel e do "quanto devo".`
            : 'Este lançamento sai da lista e do painel.'
        }
        aoConfirmar={async () => {
          if (compra.data) {
            await apagarParcelamento(compra.data.id)
            await depois('Compra parcelada apagada.')
          } else {
            await apagarLancamento(lancamento.id)
            await depois('Lançamento apagado.')
          }
        }}
        aoFechar={() => setExcluindo(false)}
      />
    )
  }

  if (compra.data) {
    const parcelamento = compra.data
    return (
      <FormLancamento
        titulo={`Compra parcelada em ${parcelamento.parcelas}x`}
        modo="parcelamento"
        inicial={formDoParcelamento(parcelamento)}
        daPluggy={daPluggy}
        aoSalvar={async (dados: DadosLancamento) => {
          await atualizarParcelamento(parcelamento.id, dados)
          await depois('Compra parcelada salva.')
        }}
        aoApagar={() => setExcluindo(true)}
        aoFechar={aoFechar}
        detalhe={
          <details className="parcelas">
            <summary>Ver as {parcelamento.parcelas} parcelas</summary>
            <ul>
              {parcelamento.itens.map((p) => (
                <li key={p.id}>
                  {p.parcela}ª · {dataBR(p.data)} · fatura de {rotuloMes(p.competencia)}
                </li>
              ))}
            </ul>
          </details>
        }
      />
    )
  }

  return (
    <FormLancamento
      titulo="Editar lançamento"
      modo="lancamento"
      inicial={formDoLancamento(lancamento)}
      daPluggy={daPluggy}
      aoSalvar={async (dados: DadosLancamento) => {
        await atualizarLancamento(lancamento.id, dados)
        await depois('Lançamento salvo.')
      }}
      aoApagar={() => setExcluindo(true)}
      aoFechar={aoFechar}
    />
  )
}
