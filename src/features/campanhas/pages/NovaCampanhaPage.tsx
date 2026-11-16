import { useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Check, Plus, Trash2 } from 'lucide-react'
import { Card } from '@/components/common/Card'
import { LoadingState } from '@/components/common/EmptyState'
import { ErroConsulta } from '@/components/common/ErroConsulta'
import { PageHeader } from '@/components/common/PageHeader'
import { useToast } from '@/components/common/ToastProvider'
import {
  btnPrimary,
  btnSecondary,
  btnSmallDanger,
  btnSmallEdit,
  FieldError,
  FieldLabel,
  inputClass,
  selectClass,
  textareaClass,
} from '@/components/common/form'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'
import { listarGruposLojas } from '@/features/grupos-lojas/services/gruposLojas.service'
import { useCanais, useLojas, useTiposBeneficio } from '@/hooks/useCadastros'
import { getErrorMessage } from '@/lib/api-error'
import {
  dataInputParaIso,
  ehUuid,
  formatCurrency,
  formatDateOnly,
  hojeParaDataInput,
  parseDecimalBR,
} from '@/lib/utils'
import {
  adicionarRegra,
  criarCampanha,
  criarRestricao,
  excluirCampanha,
} from '../services/campanhas.service'
import { descreverBeneficio } from '../format'
import { TIPOS_REGRA, rotuloTipoRegra, type SalvarRegraDto, type TipoRegraCodigo } from '../types'

interface RegraForm {
  key: string
  tipo: TipoRegraCodigo
  valor: string
  ids: string
  descricao: string
}

interface FormState {
  nome: string
  dataInicio: string
  dataFim: string
  grupoId: string
  lojaIds: string[]
  canalIds: string[]
  regras: RegraForm[]
  tipoBeneficioId: string
  valorBeneficio: string
  valorMaximoDesconto: string
  valorMinimo: string
  limiteUsoCliente: string
  validadeInicio: string
  validadeFim: string
}

const novaRegra = (): RegraForm => ({
  key: crypto.randomUUID(),
  tipo: 'VALOR_MINIMO',
  valor: '',
  ids: '',
  descricao: '',
})

const FORM_INICIAL: FormState = {
  nome: '',
  dataInicio: '',
  dataFim: '',
  grupoId: '',
  lojaIds: [],
  canalIds: [],
  regras: [novaRegra()],
  tipoBeneficioId: '',
  valorBeneficio: '',
  valorMaximoDesconto: '',
  valorMinimo: '',
  limiteUsoCliente: '1',
  validadeInicio: '',
  validadeFim: '',
}

const ETAPAS = ['Informações', 'Regras', 'Benefício', 'Restrições', 'Revisão'] as const

type Erros = Record<string, string>

function listaDeIds(texto: string): string[] {
  return texto
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function validarEtapa(etapa: number, f: FormState, unidade: string | null | undefined): Erros {
  const e: Erros = {}
  if (etapa === 0) {
    if (!f.nome.trim()) e.nome = 'Informe o nome da campanha.'
    if (f.nome.trim().length > 200) e.nome = 'Máximo de 200 caracteres.'
    if (!f.dataInicio) e.dataInicio = 'Informe a data de início.'
    if (!f.dataFim) e.dataFim = 'Informe a data de término.'
    if (f.dataInicio && f.dataFim && f.dataFim < f.dataInicio)
      e.dataFim = 'A data de término não pode ser anterior à de início.'
    else if (f.dataFim && f.dataFim < hojeParaDataInput())
      e.dataFim = 'A data de término não pode ser anterior a hoje: a campanha já nasceria vencida.'
    if (!f.grupoId) e.grupoId = 'Selecione o grupo de lojas.'
    if (f.lojaIds.length === 0) e.lojaIds = 'Selecione ao menos uma loja.'
    if (f.canalIds.length === 0) e.canalIds = 'Selecione ao menos um canal.'
  }
  if (etapa === 1) {
    if (f.regras.length === 0) e.regras = 'Adicione ao menos uma regra.'
    f.regras.forEach((r, i) => {
      if (r.tipo === 'VALOR_MINIMO') {
        const v = parseDecimalBR(r.valor)
        if (v === null || v <= 0) e[`regra_${i}`] = 'Informe um valor maior que zero.'
      } else {
        const ids = listaDeIds(r.ids)
        if (ids.length === 0) e[`regra_${i}`] = 'Informe ao menos um ID (UUID).'
        else if (ids.some((id) => !ehUuid(id))) e[`regra_${i}`] = 'Todos os IDs devem ser UUIDs válidos.'
      }
    })
  }
  if (etapa === 2) {
    if (!f.tipoBeneficioId) e.tipoBeneficioId = 'Selecione o tipo de benefício.'
    const v = parseDecimalBR(f.valorBeneficio)
    if (v === null || v <= 0) e.valorBeneficio = 'Informe um valor maior que zero.'
    else if (unidade === 'PERCENTUAL' && v > 100) e.valorBeneficio = 'O percentual não pode passar de 100%.'
    if (f.valorMaximoDesconto.trim()) {
      const max = parseDecimalBR(f.valorMaximoDesconto)
      if (max === null || max <= 0) e.valorMaximoDesconto = 'Informe um valor maior que zero ou deixe em branco.'
    }
  }
  if (etapa === 3) {
    const min = parseDecimalBR(f.valorMinimo)
    if (min === null) e.valorMinimo = 'Informe o valor mínimo de compra (use 0 para não exigir mínimo).'
    const lim = Number(f.limiteUsoCliente)
    if (!Number.isInteger(lim) || lim < 1) e.limiteUsoCliente = 'Informe um limite de uso de 1 ou mais.'
    if (!f.validadeInicio) e.validadeInicio = 'Informe o início da validade.'
    if (!f.validadeFim) e.validadeFim = 'Informe o fim da validade.'
    if (f.validadeInicio && f.validadeFim && f.validadeFim < f.validadeInicio)
      e.validadeFim = 'O fim da validade não pode ser anterior ao início.'
  }
  return e
}

function Stepper({ atual }: { atual: number }) {
  return (
    <ol className="flex items-center gap-2 overflow-x-auto" aria-label="Etapas">
      {ETAPAS.map((nome, i) => {
        const feita = i < atual
        const ativa = i === atual
        return (
          <li key={nome} className="flex flex-shrink-0 items-center gap-2" aria-current={ativa ? 'step' : undefined}>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                feita
                  ? 'bg-blue-600 text-white'
                  : ativa
                    ? 'border-2 border-blue-600 text-blue-600'
                    : 'border border-slate-300 text-slate-400'
              }`}
            >
              {feita ? <Check size={14} aria-hidden="true" /> : i + 1}
            </span>
            <span className={`text-sm ${ativa ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>{nome}</span>
            {i < ETAPAS.length - 1 && <span className="mx-1 h-px w-6 bg-slate-200" aria-hidden="true" />}
          </li>
        )
      })}
    </ol>
  )
}

export default function NovaCampanhaPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const { can } = usePermissao()
  const ehAdmin = can(PERMISSOES.campanhasCriar)

  const gruposQuery = useQuery({ queryKey: ['grupos-lojas'], queryFn: listarGruposLojas, enabled: ehAdmin })
  const lojasQuery = useLojas()
  const canaisQuery = useCanais()
  const tiposQuery = useTiposBeneficio()

  const [etapa, setEtapa] = useState(0)
  const [form, setForm] = useState<FormState>(FORM_INICIAL)
  const [erros, setErros] = useState<Erros>({})

  const grupos = gruposQuery.data ?? []
  const lojasDoGrupo = useMemo(
    () => (lojasQuery.data ?? []).filter((l) => l.grupoId === form.grupoId),
    [lojasQuery.data, form.grupoId]
  )
  const canais = canaisQuery.data ?? []
  const tiposAtivos = (tiposQuery.data ?? []).filter((t) => t.ativo)
  const tipoSelecionado = tiposQuery.data?.find((t) => t.id === form.tipoBeneficioId)

  const set = <K extends keyof FormState>(campo: K, valor: FormState[K]) =>
    setForm((f) => ({ ...f, [campo]: valor }))

  const alternar = (campo: 'lojaIds' | 'canalIds', id: string) =>
    setForm((f) => ({
      ...f,
      [campo]: f[campo].includes(id) ? f[campo].filter((x) => x !== id) : [...f[campo], id],
    }))

  const atualizarRegra = (key: string, parcial: Partial<RegraForm>) =>
    setForm((f) => ({ ...f, regras: f.regras.map((r) => (r.key === key ? { ...r, ...parcial } : r)) }))

  const enviar = useMutation({
    mutationFn: async () => {
      const valorBeneficio = parseDecimalBR(form.valorBeneficio)
      const campanha = await criarCampanha({
        nome: form.nome.trim(),
        dataInicio: dataInputParaIso(form.dataInicio),
        dataFim: dataInputParaIso(form.dataFim),
        grupoLojasId: form.grupoId,
        tipoBeneficioId: form.tipoBeneficioId,
        lojaIds: form.lojaIds,
        canalIds: form.canalIds,
        valorBeneficio,
        valorMaximoDesconto: parseDecimalBR(form.valorMaximoDesconto),
      })

      try {
        for (const r of form.regras) {
          const dto: SalvarRegraDto = {
            tipo: r.tipo,
            descricao: r.descricao.trim() || null,
            valor: r.tipo === 'VALOR_MINIMO' ? parseDecimalBR(r.valor) : null,
            produtoIds: r.tipo === 'ITEM_ESPECIFICO' ? listaDeIds(r.ids) : undefined,
            categoriaIds: r.tipo === 'CATEGORIA' ? listaDeIds(r.ids) : undefined,
          }
          await adicionarRegra(campanha.id, dto)
        }
        await criarRestricao(campanha.id, {
          valorMinimo: parseDecimalBR(form.valorMinimo),
          limiteUsoCliente: Number(form.limiteUsoCliente),
          dataInicioValidade: dataInputParaIso(form.validadeInicio),
          dataFimValidade: dataInputParaIso(form.validadeFim),
          // Na API, os canais da restrição substituem os canais da campanha: mantém os mesmos.
          canais: form.canalIds,
        })
      } catch (err) {
        // Evita deixar uma campanha incompleta na fila de aprovação.
        await excluirCampanha(campanha.id).catch(() => undefined)
        throw err
      }
      return campanha
    },
    onSuccess: (campanha) => {
      void queryClient.invalidateQueries({ queryKey: ['campanhas'] })
      void queryClient.invalidateQueries({ queryKey: ['solicitacoes'] })
      showToast('Campanha criada e enviada para aprovação.')
      navigate(`/campanhas/${campanha.id}`)
    },
    onError: (err) => showToast(getErrorMessage(err, 'Não foi possível criar a campanha.'), 'error'),
  })

  const avancar = () => {
    const e = validarEtapa(etapa, form, tipoSelecionado?.unidadeValor)
    setErros(e)
    if (Object.keys(e).length > 0) return
    // Sugere a validade igual à vigência da campanha ao entrar na etapa de restrições.
    if (etapa === 2 && !form.validadeInicio && !form.validadeFim) {
      setForm((f) => ({ ...f, validadeInicio: f.dataInicio, validadeFim: f.dataFim }))
    }
    setEtapa((x) => x + 1)
  }

  const voltar = () => {
    setErros({})
    setEtapa((x) => Math.max(0, x - 1))
  }

  const carregando = gruposQuery.isLoading || lojasQuery.isLoading || canaisQuery.isLoading || tiposQuery.isLoading
  const podeGerenciarLojas = can(PERMISSOES.lojasGerenciar)

  if (!ehAdmin) {
    return (
      <div className="space-y-6">
        <PageHeader title="Nova campanha" />
        <Card>
          <p className="text-sm text-slate-600">
            Você não tem permissão para criar campanhas. As solicitações enviadas são analisadas na{' '}
            <Link to="/aprovacao" className="font-semibold text-blue-600 hover:underline">
              fila de aprovação
            </Link>
            .
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/campanhas"
          className="mb-3 inline-flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-800"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Voltar para campanhas
        </Link>
        <PageHeader
          title="Nova campanha"
          description="Preencha as etapas abaixo. Ao final, a campanha é enviada para aprovação de um gestor."
        />
      </div>

      <Card>
        <Stepper atual={etapa} />
      </Card>

      <Card>
        {carregando ? (
          <LoadingState message="Carregando cadastros…" />
        ) : (
          <div className="space-y-6">
            {etapa === 0 && (
              <>
                <div>
                  <FieldLabel htmlFor="c-nome">Nome da campanha *</FieldLabel>
                  <input
                    id="c-nome"
                    className={inputClass}
                    maxLength={200}
                    placeholder="Ex: Black Friday 2026 – 30% OFF"
                    value={form.nome}
                    onChange={(e) => set('nome', e.target.value)}
                  />
                  <FieldError message={erros.nome} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel htmlFor="c-inicio">Data de início *</FieldLabel>
                    <input
                      id="c-inicio"
                      type="date"
                      className={inputClass}
                      value={form.dataInicio}
                      onChange={(e) => set('dataInicio', e.target.value)}
                    />
                    <FieldError message={erros.dataInicio} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="c-fim">Data de término *</FieldLabel>
                    <input
                      id="c-fim"
                      type="date"
                      className={inputClass}
                      min={form.dataInicio && form.dataInicio > hojeParaDataInput() ? form.dataInicio : hojeParaDataInput()}
                      value={form.dataFim}
                      onChange={(e) => set('dataFim', e.target.value)}
                    />
                    <FieldError message={erros.dataFim} />
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor="c-grupo">Grupo de lojas *</FieldLabel>
                  <select
                    id="c-grupo"
                    className={selectClass}
                    value={form.grupoId}
                    disabled={gruposQuery.isError}
                    onChange={(e) => setForm((f) => ({ ...f, grupoId: e.target.value, lojaIds: [] }))}
                  >
                    <option value="">Selecione um grupo</option>
                    {grupos.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nome}
                      </option>
                    ))}
                  </select>
                  <FieldError message={erros.grupoId} />
                  {gruposQuery.isError && (
                    <ErroConsulta
                      message={getErrorMessage(gruposQuery.error, 'Não foi possível carregar os grupos de lojas.')}
                      onRetry={() => void gruposQuery.refetch()}
                      retrying={gruposQuery.isFetching}
                    />
                  )}
                  {gruposQuery.isSuccess && grupos.length === 0 && (
                    <p className="mt-1.5 text-xs text-amber-700">
                      Cadastre um grupo primeiro.{' '}
                      {podeGerenciarLojas ? (
                        <Link to="/grupos-lojas" className="font-semibold underline">
                          Ir para Grupos de Lojas
                        </Link>
                      ) : (
                        'Peça a um administrador para cadastrar um grupo de lojas.'
                      )}
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="mb-1.5 flex w-full items-center justify-between text-sm font-medium text-slate-700">
                    Lojas participantes *
                    {lojasDoGrupo.length > 0 && (
                      <button
                        type="button"
                        className="text-xs font-medium text-blue-600 hover:underline"
                        onClick={() =>
                          set(
                            'lojaIds',
                            form.lojaIds.length === lojasDoGrupo.length ? [] : lojasDoGrupo.map((l) => l.id)
                          )
                        }
                      >
                        {form.lojaIds.length === lojasDoGrupo.length ? 'Limpar seleção' : 'Selecionar todas'}
                      </button>
                    )}
                  </legend>
                  {lojasQuery.isError ? (
                    <ErroConsulta
                      message={getErrorMessage(lojasQuery.error, 'Não foi possível carregar as lojas.')}
                      onRetry={() => void lojasQuery.refetch()}
                      retrying={lojasQuery.isFetching}
                    />
                  ) : !form.grupoId ? (
                    <p className="text-xs text-slate-400">Selecione um grupo para listar as lojas.</p>
                  ) : lojasDoGrupo.length === 0 ? (
                    <p className="text-xs text-slate-400">Este grupo não possui lojas cadastradas.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {lojasDoGrupo.map((l) => (
                        <ChipOpcao
                          key={l.id}
                          ativo={form.lojaIds.includes(l.id)}
                          onClick={() => alternar('lojaIds', l.id)}
                        >
                          {l.nome}
                        </ChipOpcao>
                      ))}
                    </div>
                  )}
                  <FieldError message={erros.lojaIds} />
                </fieldset>

                <fieldset>
                  <legend className="mb-1.5 text-sm font-medium text-slate-700">Canais permitidos *</legend>
                  {canaisQuery.isError ? (
                    <ErroConsulta
                      message={getErrorMessage(canaisQuery.error, 'Não foi possível carregar os canais.')}
                      onRetry={() => void canaisQuery.refetch()}
                      retrying={canaisQuery.isFetching}
                    />
                  ) : canais.length === 0 ? (
                    <p className="text-xs text-slate-400">Nenhum canal cadastrado.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {canais.map((c) => (
                        <ChipOpcao key={c.id} ativo={form.canalIds.includes(c.id)} onClick={() => alternar('canalIds', c.id)}>
                          {c.nome}
                        </ChipOpcao>
                      ))}
                    </div>
                  )}
                  <FieldError message={erros.canalIds} />
                </fieldset>
              </>
            )}

            {etapa === 1 && (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-800">Regras de elegibilidade</h2>
                    <p className="text-sm text-slate-500">
                      O cliente precisa atender a todas as regras para que o voucher seja aceito.
                    </p>
                  </div>
                  <button
                    type="button"
                    className={btnSmallEdit}
                    onClick={() => setForm((f) => ({ ...f, regras: [...f.regras, novaRegra()] }))}
                  >
                    <Plus size={13} aria-hidden="true" />
                    Adicionar regra
                  </button>
                </div>
                <FieldError message={erros.regras} />

                <div className="space-y-3">
                  {form.regras.map((r, i) => (
                    <div key={r.key} className="rounded-xl border border-slate-200 p-4">
                      <div className="grid gap-4 sm:grid-cols-12">
                        <div className="sm:col-span-5">
                          <FieldLabel htmlFor={`r-tipo-${r.key}`}>Tipo de regra</FieldLabel>
                          <select
                            id={`r-tipo-${r.key}`}
                            className={selectClass}
                            value={r.tipo}
                            onChange={(e) =>
                              atualizarRegra(r.key, { tipo: e.target.value as TipoRegraCodigo, valor: '', ids: '' })
                            }
                          >
                            {TIPOS_REGRA.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                          <p className="mt-1 text-xs text-slate-400">
                            {TIPOS_REGRA.find((t) => t.value === r.tipo)?.descricao}
                          </p>
                        </div>

                        <div className="sm:col-span-6">
                          {r.tipo === 'VALOR_MINIMO' ? (
                            <>
                              <FieldLabel htmlFor={`r-valor-${r.key}`}>Valor mínimo (R$)</FieldLabel>
                              <input
                                id={`r-valor-${r.key}`}
                                inputMode="decimal"
                                className={inputClass}
                                placeholder="0,00"
                                value={r.valor}
                                onChange={(e) => atualizarRegra(r.key, { valor: e.target.value })}
                              />
                            </>
                          ) : (
                            <>
                              <FieldLabel htmlFor={`r-ids-${r.key}`}>
                                {r.tipo === 'ITEM_ESPECIFICO' ? 'IDs dos produtos' : 'IDs das categorias'} (UUID)
                              </FieldLabel>
                              <textarea
                                id={`r-ids-${r.key}`}
                                rows={3}
                                className={`${textareaClass} font-mono text-xs`}
                                placeholder="Um UUID por linha (ou separados por vírgula)"
                                value={r.ids}
                                onChange={(e) => atualizarRegra(r.key, { ids: e.target.value })}
                              />
                            </>
                          )}
                          <FieldError message={erros[`regra_${i}`]} />
                        </div>

                        <div className="flex items-start justify-end sm:col-span-1">
                          <button
                            type="button"
                            aria-label={`Remover regra ${i + 1}`}
                            className={`${btnSmallDanger} mt-6 h-9 w-9 justify-center`}
                            disabled={form.regras.length === 1}
                            onClick={() =>
                              setForm((f) => ({ ...f, regras: f.regras.filter((x) => x.key !== r.key) }))
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="sm:col-span-12">
                          <FieldLabel htmlFor={`r-desc-${r.key}`}>Descrição (opcional)</FieldLabel>
                          <input
                            id={`r-desc-${r.key}`}
                            className={inputClass}
                            value={r.descricao}
                            onChange={(e) => atualizarRegra(r.key, { descricao: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {etapa === 2 && (
              <>
                <div>
                  <FieldLabel htmlFor="c-tipo-beneficio">Tipo de benefício *</FieldLabel>
                  <select
                    id="c-tipo-beneficio"
                    className={selectClass}
                    value={form.tipoBeneficioId}
                    disabled={tiposQuery.isError}
                    onChange={(e) => set('tipoBeneficioId', e.target.value)}
                  >
                    <option value="">Selecione um tipo</option>
                    {tiposAtivos.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nome}
                      </option>
                    ))}
                  </select>
                  <FieldError message={erros.tipoBeneficioId} />
                  {tiposQuery.isError && (
                    <ErroConsulta
                      message={getErrorMessage(tiposQuery.error, 'Não foi possível carregar os tipos de benefício.')}
                      onRetry={() => void tiposQuery.refetch()}
                      retrying={tiposQuery.isFetching}
                    />
                  )}
                </div>

                <div className="max-w-xs">
                  <FieldLabel htmlFor="c-valor-beneficio">
                    Valor do benefício{' '}
                    {tipoSelecionado?.unidadeValor === 'PERCENTUAL'
                      ? '(%)'
                      : tipoSelecionado?.unidadeValor === 'MONETARIO'
                        ? '(R$)'
                        : ''}{' '}
                    *
                  </FieldLabel>
                  <input
                    id="c-valor-beneficio"
                    inputMode="decimal"
                    className={inputClass}
                    placeholder="0,00"
                    value={form.valorBeneficio}
                    onChange={(e) => set('valorBeneficio', e.target.value)}
                  />
                  <FieldError message={erros.valorBeneficio} />
                </div>

                <div className="max-w-xs">
                  <FieldLabel htmlFor="c-valor-maximo">Desconto máximo (R$) — opcional</FieldLabel>
                  <input
                    id="c-valor-maximo"
                    inputMode="decimal"
                    className={inputClass}
                    placeholder="Ex.: 200,00"
                    value={form.valorMaximoDesconto}
                    onChange={(e) => set('valorMaximoDesconto', e.target.value)}
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Teto em reais para o desconto de cada compra. Ex.: 20% com máximo de R$ 200,00 — em uma compra de
                    R$ 8.000 o desconto será de R$ 200,00, e não de R$ 1.600,00.
                  </p>
                  <FieldError message={erros.valorMaximoDesconto} />
                </div>
              </>
            )}

            {etapa === 3 && (
              <>
                <p className="text-sm text-slate-500">
                  Todos os campos são necessários para a campanha ser aprovada. Os canais permitidos são os mesmos
                  da etapa 1.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel htmlFor="c-valor-minimo">Valor mínimo de compra (R$) *</FieldLabel>
                    <input
                      id="c-valor-minimo"
                      inputMode="decimal"
                      className={inputClass}
                      placeholder="0,00"
                      value={form.valorMinimo}
                      onChange={(e) => set('valorMinimo', e.target.value)}
                    />
                    <FieldError message={erros.valorMinimo} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="c-limite-uso">Limite de uso por cliente *</FieldLabel>
                    <input
                      id="c-limite-uso"
                      type="number"
                      min="1"
                      step="1"
                      className={inputClass}
                      value={form.limiteUsoCliente}
                      onChange={(e) => set('limiteUsoCliente', e.target.value)}
                    />
                    <FieldError message={erros.limiteUsoCliente} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="c-val-inicio">Validade do voucher — início *</FieldLabel>
                    <input
                      id="c-val-inicio"
                      type="date"
                      className={inputClass}
                      value={form.validadeInicio}
                      onChange={(e) => set('validadeInicio', e.target.value)}
                    />
                    <FieldError message={erros.validadeInicio} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="c-val-fim">Validade do voucher — fim *</FieldLabel>
                    <input
                      id="c-val-fim"
                      type="date"
                      className={inputClass}
                      min={form.validadeInicio || undefined}
                      value={form.validadeFim}
                      onChange={(e) => set('validadeFim', e.target.value)}
                    />
                    <FieldError message={erros.validadeFim} />
                  </div>
                </div>
              </>
            )}

            {etapa === 4 && (
              <Revisao form={form} grupos={grupos} lojas={lojasQuery.data ?? []} canais={canais} tipo={tipoSelecionado} />
            )}

            <div className="flex items-center justify-between border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={voltar}
                disabled={etapa === 0 || enviar.isPending}
                className={btnSecondary}
              >
                Voltar
              </button>
              {etapa < ETAPAS.length - 1 ? (
                <button type="button" onClick={avancar} className={btnPrimary}>
                  Continuar
                </button>
              ) : (
                <button type="button" onClick={() => enviar.mutate()} disabled={enviar.isPending} className={btnPrimary}>
                  {enviar.isPending ? 'Enviando…' : 'Enviar para aprovação'}
                </button>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

function ChipOpcao({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
        ativo
          ? 'border-blue-600 bg-blue-600 text-white'
          : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600'
      }`}
    >
      {ativo && <Check size={13} aria-hidden="true" />}
      {children}
    </button>
  )
}

function LinhaRevisao({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4 border-b border-slate-100 py-3 last:border-0">
      <dt className="w-44 flex-shrink-0 text-sm text-slate-500">{rotulo}</dt>
      <dd className="text-sm font-medium text-slate-800">{valor}</dd>
    </div>
  )
}

function Revisao({
  form,
  grupos,
  lojas,
  canais,
  tipo,
}: {
  form: FormState
  grupos: { id: string; nome: string }[]
  lojas: { id: string; nome: string }[]
  canais: { id: string; nome: string }[]
  tipo: { nome: string; unidadeValor?: string | null } | undefined
}) {
  const nomes = (lista: { id: string; nome: string }[], ids: string[]) =>
    lista
      .filter((x) => ids.includes(x.id))
      .map((x) => x.nome)
      .join(', ')

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-800">Revisão da campanha</h2>
        <p className="text-sm text-slate-500">Confira os dados antes de enviar para aprovação.</p>
      </div>
      <dl className="rounded-xl border border-slate-200 px-5">
        <LinhaRevisao rotulo="Nome" valor={form.nome} />
        <LinhaRevisao
          rotulo="Vigência"
          valor={`${formatDateOnly(dataInputParaIso(form.dataInicio))} a ${formatDateOnly(dataInputParaIso(form.dataFim))}`}
        />
        <LinhaRevisao rotulo="Grupo de lojas" valor={grupos.find((g) => g.id === form.grupoId)?.nome} />
        <LinhaRevisao rotulo="Lojas" valor={nomes(lojas, form.lojaIds)} />
        <LinhaRevisao rotulo="Canais" valor={nomes(canais, form.canalIds)} />
        <LinhaRevisao
          rotulo="Regras"
          valor={
            <ul className="space-y-1">
              {form.regras.map((r) => (
                <li key={r.key}>
                  {rotuloTipoRegra(r.tipo)}
                  {r.tipo === 'VALOR_MINIMO'
                    ? `: ${formatCurrency(parseDecimalBR(r.valor))}`
                    : ` (${listaDeIds(r.ids).length} ${listaDeIds(r.ids).length === 1 ? 'ID' : 'IDs'})`}
                </li>
              ))}
            </ul>
          }
        />
        <LinhaRevisao rotulo="Benefício" valor={descreverBeneficio(tipo, parseDecimalBR(form.valorBeneficio))} />
        <LinhaRevisao
          rotulo="Desconto máximo"
          valor={form.valorMaximoDesconto.trim() ? formatCurrency(parseDecimalBR(form.valorMaximoDesconto)) : 'Sem limite'}
        />
        <LinhaRevisao rotulo="Valor mínimo" valor={formatCurrency(parseDecimalBR(form.valorMinimo))} />
        <LinhaRevisao rotulo="Limite por cliente" valor={form.limiteUsoCliente} />
        <LinhaRevisao
          rotulo="Validade do voucher"
          valor={`${formatDateOnly(dataInputParaIso(form.validadeInicio))} a ${formatDateOnly(dataInputParaIso(form.validadeFim))}`}
        />
      </dl>
    </div>
  )
}
