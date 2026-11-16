import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/components/common/Modal'
import { btnPrimary, btnSecondary, FieldError, FieldLabel, inputClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { dataInputParaIso, hojeParaDataInput, isoParaDataInput, parseDecimalBR } from '@/lib/utils'
import { atualizarCampanha } from '../services/campanhas.service'
import type { Campanha } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  campanha: Campanha
  /** `PERCENTUAL` limita o valor a 100. */
  unidadeValor?: string | null
}

export function EditarCampanhaDialog({ open, onClose, campanha, unidadeValor }: Props) {
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [nome, setNome] = useState('')
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [valor, setValor] = useState('')
  const [valorMaximo, setValorMaximo] = useState('')
  const [erros, setErros] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setNome(campanha.nome)
    setDataInicio(isoParaDataInput(campanha.dataInicio))
    setDataFim(isoParaDataInput(campanha.dataFim))
    setValor(campanha.valorBeneficio == null ? '' : String(campanha.valorBeneficio).replace('.', ','))
    setValorMaximo(campanha.valorMaximoDesconto == null ? '' : String(campanha.valorMaximoDesconto).replace('.', ','))
    setErros({})
  }, [open, campanha])

  const salvar = useMutation({
    mutationFn: () =>
      atualizarCampanha(campanha.id, {
        nome: nome.trim(),
        dataInicio: dataInputParaIso(dataInicio),
        dataFim: dataInputParaIso(dataFim),
        valorBeneficio: parseDecimalBR(valor),
        valorMaximoDesconto: parseDecimalBR(valorMaximo),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['campanhas'] })
      showToast('Campanha atualizada com sucesso.')
      onClose()
    },
    onError: (err) => showToast(getErrorMessage(err, 'Não foi possível atualizar a campanha.'), 'error'),
  })

  function submeter() {
    const e: Record<string, string> = {}
    if (!nome.trim()) e.nome = 'Informe o nome da campanha.'
    if (!dataInicio) e.dataInicio = 'Informe a data de início.'
    if (!dataFim) e.dataFim = 'Informe a data de término.'
    if (dataInicio && dataFim && dataFim < dataInicio) e.dataFim = 'O término não pode ser anterior ao início.'
    else if (dataFim && dataFim !== isoParaDataInput(campanha.dataFim) && dataFim < hojeParaDataInput())
      e.dataFim = 'O término não pode ser anterior a hoje: a campanha já nasceria vencida.'
    const v = parseDecimalBR(valor)
    if (v === null || v <= 0) e.valor = 'Informe um valor maior que zero.'
    else if (unidadeValor === 'PERCENTUAL' && v > 100) e.valor = 'O percentual não pode passar de 100%.'
    if (valorMaximo.trim()) {
      const max = parseDecimalBR(valorMaximo)
      if (max === null || max <= 0) e.valorMaximo = 'Informe um valor maior que zero ou deixe em branco.'
    }
    setErros(e)
    if (Object.keys(e).length === 0) salvar.mutate()
  }

  return (
    <Modal open={open} onClose={onClose} title="Editar campanha">
      <div className="space-y-4">
        <div>
          <FieldLabel htmlFor="e-nome">Nome</FieldLabel>
          <input
            id="e-nome"
            className={inputClass}
            maxLength={200}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
          <FieldError message={erros.nome} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="e-inicio">Início</FieldLabel>
            <input
              id="e-inicio"
              type="date"
              className={inputClass}
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />
            <FieldError message={erros.dataInicio} />
          </div>
          <div>
            <FieldLabel htmlFor="e-fim">Término</FieldLabel>
            <input
              id="e-fim"
              type="date"
              className={inputClass}
              min={dataInicio || undefined}
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
            />
            <FieldError message={erros.dataFim} />
          </div>
        </div>
        <div>
          <FieldLabel htmlFor="e-valor">Valor do benefício</FieldLabel>
          <input
            id="e-valor"
            inputMode="decimal"
            className={inputClass}
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
          <FieldError message={erros.valor} />
        </div>
        <div>
          <FieldLabel htmlFor="e-valor-maximo">Desconto máximo (R$) — opcional</FieldLabel>
          <input
            id="e-valor-maximo"
            inputMode="decimal"
            className={inputClass}
            placeholder="Ex.: 200,00"
            value={valorMaximo}
            onChange={(e) => setValorMaximo(e.target.value)}
          />
          <FieldError message={erros.valorMaximo} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancelar
          </button>
          <button type="button" onClick={submeter} disabled={salvar.isPending} className={btnPrimary}>
            {salvar.isPending ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
