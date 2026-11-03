import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppContext } from '@/context/AppContext'
import { useAuthContext } from '@/context/AuthContext'
import { iniciais } from '@/components/layout/navegacao'
import { Modal } from '@/components/common/Modal'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { ScreenState } from '@/components/common/ScreenState'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatDateOnly as formatarDataIso, formatDateTime } from '@/lib/utils'
import { mensagemErroDecisao, statusHttp } from '@/features/aprovacao/erros'
import { DecisaoInfo } from '@/features/aprovacao/components/DecisaoInfo'
import {
  useAprovarSolicitacao,
  useRejeitarSolicitacao,
  useSolicitacao,
  useSolicitacoes,
} from '@/features/aprovacao/hooks/useSolicitacoes'
import { verificarPendencias } from '@/features/aprovacao/pendencias'
import { StatusSolicitacaoBadge } from '@/features/aprovacao/status'
import type { SolicitacaoListaItem } from '@/features/aprovacao/types'
import { useBandeiras, useLojas } from '@/hooks/useCadastros'

type StepId = 1 | 2 | 3 | 4 | 5

interface Regra {
  operador: string
  valor: string
}

interface FormData {
  // Step 1
  nomeCampanha: string
  descricao: string
  dataInicio: string
  dataTermino: string
  beneficioCampanha: string
  // F22: bandeira (grupo de lojas) e lojas em que a campanha é válida
  grupoLojasId: string
  lojaIds: string[]
  // Step 2
  tipoMecanica: '' | 'valor_minimo' | 'produto_especifico' | 'categoria'
  regras: Regra[]
  combinacaoRegras: 'todas' | 'qualquer'
  // Step 3
  tipoBeneficio: 'percentual' | 'valor_fixo' | 'frete_gratis'
  valorBeneficio: string
  limiteVouchers: string
  // Step 4
  compraMinima: string
  limitePorCliente: string
  canaisPermitidos: string[]
  periodoUtilizacaoInicio: string
  periodoUtilizacaoFim: string
}

const initialForm: FormData = {
  nomeCampanha: '',
  descricao: '',
  dataInicio: '',
  dataTermino: '',
  beneficioCampanha: '',
  grupoLojasId: '',
  lojaIds: [],
  tipoMecanica: '',
  regras: [{ operador: 'gte', valor: '100,00' }],
  combinacaoRegras: 'todas',
  tipoBeneficio: 'percentual',
  valorBeneficio: '',
  limiteVouchers: '',
  compraMinima: '',
  limitePorCliente: '',
  canaisPermitidos: [],
  periodoUtilizacaoInicio: '',
  periodoUtilizacaoFim: '',
}

const STEPS = [
  { id: 1, label: 'Dados básicos' },
  { id: 2, label: 'Benefício' },
  { id: 3, label: 'Regras' },
  { id: 4, label: 'Restrições' },
  { id: 5, label: 'Revisão' },
]

const DRAFT_STORAGE_KEY = 'rsiv.campanhas.nova.rascunho'

function isFormData(value: unknown): value is FormData {
  if (!value || typeof value !== 'object') return false
  const form = value as Record<string, unknown>
  const stringFields = [
    'nomeCampanha',
    'descricao',
    'dataInicio',
    'dataTermino',
    'beneficioCampanha',
    'valorBeneficio',
    'limiteVouchers',
    'compraMinima',
    'limitePorCliente',
    'periodoUtilizacaoInicio',
    'periodoUtilizacaoFim',
  ]

  return (
    stringFields.every((field) => typeof form[field] === 'string') &&
    (form.tipoMecanica === '' ||
      form.tipoMecanica === 'valor_minimo' ||
      form.tipoMecanica === 'produto_especifico' ||
      form.tipoMecanica === 'categoria') &&
    (form.tipoBeneficio === 'percentual' ||
      form.tipoBeneficio === 'valor_fixo' ||
      form.tipoBeneficio === 'frete_gratis') &&
    (form.combinacaoRegras === 'todas' || form.combinacaoRegras === 'qualquer') &&
    Array.isArray(form.regras) &&
    form.regras.every(
      (regra) =>
        regra !== null &&
        typeof regra === 'object' &&
        typeof regra.operador === 'string' &&
        typeof regra.valor === 'string'
    ) &&
    Array.isArray(form.canaisPermitidos) &&
    form.canaisPermitidos.every((canal) => typeof canal === 'string')
  )
}

function numeroDoFormulario(valor: string): number {
  const normalizado = valor.trim().replace(/\s/g, '')
  if (!normalizado) return Number.NaN
  const valorNumerico = normalizado.includes(',')
    ? normalizado.replace(/\./g, '').replace(',', '.')
    : normalizado
  return Number(valorNumerico)
}

function dataValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const data = new Date(`${valor}T00:00:00`)
  const [ano, mes, dia] = valor.split('-').map(Number)
  return (
    !Number.isNaN(data.getTime()) &&
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  )
}

function validarPasso(form: FormData, passo: StepId): string[] {
  if (passo === 1) {
    const erros: string[] = []
    if (!form.nomeCampanha.trim()) erros.push('Informe o nome da campanha.')
    if (!dataValida(form.dataInicio)) erros.push('Informe uma data de início válida.')
    if (!dataValida(form.dataTermino)) erros.push('Informe uma data de término válida.')
    if (
      dataValida(form.dataInicio) &&
      dataValida(form.dataTermino) &&
      form.dataTermino < form.dataInicio
    ) {
      erros.push('A data de término não pode ser anterior à data de início.')
    }
    return erros
  }

  if (passo === 2) {
    const erros: string[] = []
    if (form.tipoBeneficio !== 'frete_gratis') {
      const valor = numeroDoFormulario(form.valorBeneficio)
      if (!Number.isFinite(valor) || valor <= 0) {
        erros.push('Informe um valor de benefício maior que zero.')
      } else if (form.tipoBeneficio === 'percentual' && valor > 100) {
        erros.push('O percentual de desconto não pode ser maior que 100%.')
      }
    }
    const limite = Number(form.limiteVouchers)
    if (!Number.isInteger(limite) || limite <= 0) {
      erros.push('Informe um limite de vouchers inteiro e maior que zero.')
    }
    return erros
  }

  if (passo === 3) {
    if (!form.tipoMecanica) return ['Selecione o tipo de mecânica da campanha.']
    if (form.regras.length === 0) return ['Adicione pelo menos uma regra de elegibilidade.']
    const erros: string[] = []
    form.regras.forEach((regra, indice) => {
      if (!regra.operador) erros.push(`Selecione a condição da regra ${indice + 1}.`)
      if (!regra.valor.trim()) {
        erros.push(`Preencha o valor da regra ${indice + 1}.`)
      } else if (
        form.tipoMecanica === 'valor_minimo' &&
        (!Number.isFinite(numeroDoFormulario(regra.valor)) || numeroDoFormulario(regra.valor) <= 0)
      ) {
        erros.push(`O valor da regra ${indice + 1} deve ser maior que zero.`)
      }
    })
    return erros
  }

  if (passo === 4) {
    const erros: string[] = []
    if (form.compraMinima && (!Number.isFinite(numeroDoFormulario(form.compraMinima)) || numeroDoFormulario(form.compraMinima) < 0)) {
      erros.push('O valor mínimo de compra deve ser um número igual ou maior que zero.')
    }
    if (form.limitePorCliente) {
      const limite = Number(form.limitePorCliente)
      if (!Number.isInteger(limite) || limite <= 0) {
        erros.push('O limite por cliente deve ser um número inteiro maior que zero.')
      }
    }
    const temInicio = Boolean(form.periodoUtilizacaoInicio)
    const temFim = Boolean(form.periodoUtilizacaoFim)
    if (temInicio !== temFim) {
      erros.push('Informe as datas de início e fim do período de utilização.')
    } else if (temInicio && temFim) {
      if (!dataValida(form.periodoUtilizacaoInicio) || !dataValida(form.periodoUtilizacaoFim)) {
        erros.push('Informe datas válidas para o período de utilização.')
      } else if (form.periodoUtilizacaoFim < form.periodoUtilizacaoInicio) {
        erros.push('O fim do período de utilização não pode ser anterior ao início.')
      }
    }
    return erros
  }

  return []
}

const CANAIS = ['E-commerce', 'Aplicativo', 'Loja física', 'Televendas']




function IconChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}
function IconPlus() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}
function IconInfo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  )
}
function IconCheck() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-sm font-medium text-slate-900 mb-1.5">{children}</label>
}

function Input({ ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 placeholder:text-slate-400 transition-all"
    />
  )
}

function Textarea({ ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 placeholder:text-slate-400 transition-all resize-none"
    />
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-base font-semibold text-slate-900 mb-5">{children}</h3>
}

function RadioCard({
  checked, onChange, label, description,
}: {
  checked: boolean; onChange: () => void; label: string; description?: string
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
        checked ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
        checked ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
      }`}>
        {checked && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
      </div>
    </button>
  )
}

function Step1({ form, setForm }: { form: FormData; setForm: React.Dispatch<React.SetStateAction<FormData>> }) {
  const { data: bandeiras = [] } = useBandeiras()
  const { data: lojas = [] } = useLojas()
  const lojasDaBandeira = lojas.filter((loja) => loja.grupo_lojas_id === form.grupoLojasId)

  const toggleLoja = (lojaId: string) => {
    setForm((f) => ({
      ...f,
      lojaIds: f.lojaIds.includes(lojaId) ? f.lojaIds.filter((id) => id !== lojaId) : [...f.lojaIds, lojaId],
    }))
  }

  return (
    <div className="space-y-5">
      <SectionTitle>Informações básicas da campanha</SectionTitle>
      <div>
        <Label>Nome da campanha <span className="text-red-400">*</span></Label>
        <Input
          placeholder="Ex: Black Friday 2025 – 30% OFF"
          value={form.nomeCampanha}
          onChange={e => setForm(f => ({ ...f, nomeCampanha: e.target.value }))}
        />
      </div>
      <div>
        <Label>Descrição</Label>
        <Textarea
          rows={3}
          placeholder="Descreva o objetivo e o público-alvo desta campanha…"
          value={form.descricao}
          onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Data de início <span className="text-red-400">*</span></Label>
          <Input
            type="date"
            value={form.dataInicio}
            onChange={e => setForm(f => ({ ...f, dataInicio: e.target.value }))}
          />
        </div>
        <div>
          <Label>Data de término <span className="text-red-400">*</span></Label>
          <Input
            type="date"
            value={form.dataTermino}
            onChange={e => setForm(f => ({ ...f, dataTermino: e.target.value }))}
          />
        </div>
      </div>
      <div>
        <Label>Benefício da campanha</Label>
        <Input
          placeholder="Ex: Desconto exclusivo para clientes premium"
          value={form.beneficioCampanha}
          onChange={e => setForm(f => ({ ...f, beneficioCampanha: e.target.value }))}
        />
        <p className="mt-1.5 text-xs text-slate-400">Aparece na listagem de campanhas para gestores.</p>
      </div>
      <div>
        <Label>Bandeira</Label>
        <div className="relative">
          <select
            value={form.grupoLojasId}
            onChange={(e) => setForm((f) => ({ ...f, grupoLojasId: e.target.value, lojaIds: [] }))}
            className="w-full appearance-none cursor-pointer px-3 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          >
            <option value="">Selecione uma bandeira</option>
            {bandeiras.map((bandeira) => (
              <option key={bandeira.id} value={bandeira.id}>
                {bandeira.nome}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-1.5 text-xs text-slate-500">Define o grupo de lojas em que a campanha pode ser usada.</p>
      </div>
      {form.grupoLojasId && (
        <div>
          <Label>Lojas participantes</Label>
          <div className="flex flex-wrap gap-2 mt-1">
            {lojasDaBandeira.length === 0 ? (
              <p className="text-sm text-slate-400">Nenhuma loja cadastrada para esta bandeira.</p>
            ) : (
              lojasDaBandeira.map((loja) => {
                const active = form.lojaIds.includes(loja.id)
                return (
                  <button
                    key={loja.id}
                    type="button"
                    onClick={() => toggleLoja(loja.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all border ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
                    }`}
                  >
                    {active && <IconCheck />}
                    {loja.nome}
                  </button>
                )
              })
            )}
          </div>
          <p className="mt-2 text-xs text-slate-500">Selecione as lojas desta bandeira participantes da campanha.</p>
        </div>
      )}
    </div>
  )
}

const OPERADORES_VALOR = [
  { value: 'gte', label: 'igual ou superior a' },
  { value: 'gt', label: 'superior a' },
  { value: 'eq', label: 'igual a' },
  { value: 'lt', label: 'inferior a' },
]
const OPERADORES_PRODUTO = [
  { value: 'contains', label: 'contém o produto' },
  { value: 'not_contains', label: 'não contém o produto' },
]
const OPERADORES_CATEGORIA = [
  { value: 'in_category', label: 'pertence à categoria' },
  { value: 'not_in_category', label: 'não pertence à categoria' },
]

function getOperadores(tipo: FormData['tipoMecanica']) {
  if (tipo === 'valor_minimo') return OPERADORES_VALOR
  if (tipo === 'produto_especifico') return OPERADORES_PRODUTO
  if (tipo === 'categoria') return OPERADORES_CATEGORIA
  return []
}

function getRuleLabel(tipo: FormData['tipoMecanica']) {
  if (tipo === 'valor_minimo') return 'Valor mínimo de compra'
  if (tipo === 'produto_especifico') return 'Produto específico'
  if (tipo === 'categoria') return 'Categoria de produtos'
  return 'Regra'
}

function getRuleIcon(tipo: FormData['tipoMecanica']) {
  if (tipo === 'valor_minimo') return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  )
  if (tipo === 'produto_especifico') return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  )
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </svg>
  )
}

function getRuleSummary(tipo: FormData['tipoMecanica'], rule: Regra): string {
  const ops = getOperadores(tipo)
  const opLabel = ops.find(o => o.value === rule.operador)?.label ?? rule.operador
  if (tipo === 'valor_minimo') {
    return `Compra ${opLabel} R$ ${rule.valor || '—'}`
  }
  if (tipo === 'produto_especifico') {
    return `O carrinho ${opLabel}: ${rule.valor || '—'}`
  }
  if (tipo === 'categoria') {
    return `O produto ${opLabel}: ${rule.valor || '—'}`
  }
  return ''
}

function Step2({ form, setForm }: { form: FormData; setForm: React.Dispatch<React.SetStateAction<FormData>> }) {
  const addRule = () =>
    setForm(f => ({ ...f, regras: [...f.regras, { operador: getOperadores(f.tipoMecanica)[0]?.value ?? '', valor: '' }] }))
  const removeRule = (i: number) =>
    setForm(f => ({ ...f, regras: f.regras.filter((_, idx) => idx !== i) }))
  const updateRule = (i: number, field: keyof Regra, val: string) =>
    setForm(f => {
      const regras = [...f.regras]
      regras[i] = { ...regras[i], [field]: val }
      return { ...f, regras }
    })

  const operadores = getOperadores(form.tipoMecanica)
  const hasMecanica = form.tipoMecanica !== ''

  const valuePlaceholder =
    form.tipoMecanica === 'valor_minimo' ? 'Ex: 100,00' :
    form.tipoMecanica === 'produto_especifico' ? 'Ex: SKU-98231 ou nome do produto' :
    'Ex: Eletrônicos, Moda, Casa & Decoração'

  const valueLabel =
    form.tipoMecanica === 'valor_minimo' ? 'Valor (R$)' :
    form.tipoMecanica === 'produto_especifico' ? 'SKU ou nome do produto' :
    'Nome da categoria'

  return (
    <div className="space-y-8">
      {/* Header with helper */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Mecânica e regras</h2>
        <p className="text-sm text-slate-400">
          Defina as condições que devem ser atendidas para que o cliente receba o benefício.
        </p>
      </div>

      {/* Divider */}
      <div className="h-px bg-slate-100" />

      {/* Section: Tipo de mecânica */}
      <div>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-0.5">Tipo de mecânica</h3>
          <p className="text-xs text-slate-400">Escolha o critério principal que determina a elegibilidade do cliente.</p>
        </div>
        <div className="relative">
          <select
            value={form.tipoMecanica}
            onChange={e => {
              const val = e.target.value as FormData['tipoMecanica']
              const firstOp = getOperadores(val)[0]?.value ?? ''
              setForm(f => ({
                ...f,
                tipoMecanica: val,
                regras: [{ operador: firstOp, valor: '' }],
              }))
            }}
            className={`w-full px-4 py-3 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-10 ${
              form.tipoMecanica === '' ? 'text-slate-400 border-slate-200' : 'text-slate-900 border-slate-200'
            }`}
          >
            <option value="" disabled>Selecione uma opção</option>
            <option value="valor_minimo">Valor mínimo de compra</option>
            <option value="produto_especifico">Produto específico</option>
            <option value="categoria">Categoria de produtos</option>
          </select>
          <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>
        {!hasMecanica && (
          <p className="mt-2 text-xs text-slate-400 flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12.01" y2="8" /><line x1="12" y1="12" x2="12" y2="16" /></svg>
            Selecione o tipo para configurar as regras de elegibilidade.
          </p>
        )}
      </div>

      {/* Section: Regras de elegibilidade */}
      {hasMecanica && (
        <div>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-0.5">Regras de elegibilidade</h3>
              <p className="text-xs text-slate-400">
                As regras determinam quando o cliente se torna elegível para receber o voucher.
              </p>
            </div>
            <button
              type="button"
              onClick={addRule}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all flex-shrink-0 ml-4"
            >
              <IconPlus />
              Adicionar regra
            </button>
          </div>

          <div className="space-y-3">
            {form.regras.map((rule, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm"
              >
                {/* Rule card header */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                      {getRuleIcon(form.tipoMecanica)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{getRuleLabel(form.tipoMecanica)}</p>
                      {rule.operador && rule.valor && (
                        <p className="text-xs text-slate-400 mt-0.5">{getRuleSummary(form.tipoMecanica, rule)}</p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRule(i)}
                    className="text-xs font-medium text-slate-400 hover:text-red-500 transition-colors px-2 py-1 rounded hover:bg-red-50"
                  >
                    Remover
                  </button>
                </div>

                {/* Rule card body */}
                <div className="px-4 py-4 grid grid-cols-2 gap-3">
                  <div>
                    <Label>Condição</Label>
                    <div className="relative">
                      <select
                        value={rule.operador}
                        onChange={e => updateRule(i, 'operador', e.target.value)}
                        className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-8"
                      >
                        {operadores.map(op => (
                          <option key={op.value} value={op.value}>{op.label}</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label>{valueLabel}</Label>
                    {form.tipoMecanica === 'valor_minimo' ? (
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 font-medium">R$</span>
                        <input
                          className="w-full pl-9 pr-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 placeholder:text-slate-400 transition-all"
                          placeholder="0,00"
                          value={rule.valor}
                          onChange={e => updateRule(i, 'valor', e.target.value)}
                        />
                      </div>
                    ) : (
                      <Input
                        placeholder={valuePlaceholder}
                        value={rule.valor}
                        onChange={e => updateRule(i, 'valor', e.target.value)}
                      />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty state if no rules somehow */}
          {form.regras.length === 0 && (
            <div className="rounded-xl border-2 border-dashed border-slate-200 px-6 py-8 text-center">
              <p className="text-sm text-slate-400">Nenhuma regra configurada. Clique em "Adicionar regra" para começar.</p>
            </div>
          )}
        </div>
      )}

      {/* Section: Combinação de regras — only when 2+ rules */}
      {hasMecanica && form.regras.length >= 2 && (
        <div>
          <div className="h-px bg-slate-100 mb-6" />
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-0.5">Como as regras devem ser combinadas?</h3>
            <p className="text-xs text-slate-400">Defina a lógica de validação quando houver mais de uma regra ativa.</p>
          </div>
          <div className="space-y-2.5">
            {[
              {
                value: 'todas' as const,
                label: 'Todas as condições devem ser atendidas',
                description: 'O cliente precisa satisfazer todas as regras simultaneamente (lógica E).',
              },
              {
                value: 'qualquer' as const,
                label: 'Pelo menos uma condição deve ser atendida',
                description: 'Basta que o cliente satisfaça qualquer uma das regras (lógica OU).',
              },
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm(f => ({ ...f, combinacaoRegras: opt.value }))}
                className={`w-full flex items-start gap-3.5 p-4 rounded-xl border-2 text-left transition-all ${
                  form.combinacaoRegras === opt.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  form.combinacaoRegras === opt.value ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
                }`}>
                  {form.combinacaoRegras === opt.value && (
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">{opt.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{opt.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Contextual helper banner */}
      {hasMecanica && (
        <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3.5">
          <div className="text-blue-400 flex-shrink-0 mt-0.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </div>
          <p className="text-xs text-blue-700 leading-relaxed">
            As regras definem quando o cliente se torna elegível para receber o voucher. O benefício só será concedido ao cliente se as condições configuradas aqui forem satisfeitas no momento da compra.
          </p>
        </div>
      )}
    </div>
  )
}

function Step3({ form, setForm }: { form: FormData; setForm: React.Dispatch<React.SetStateAction<FormData>> }) {
  const tipos = [
    { value: 'percentual', label: 'Percentual (%)', description: 'Desconto em porcentagem sobre o valor total' },
    { value: 'valor_fixo', label: 'Valor fixo (R$)', description: 'Desconto de um valor fixo em reais' },
    { value: 'frete_gratis', label: 'Frete grátis', description: 'Isenção total do valor de frete' },
  ] as const

  return (
    <div className="space-y-6">
      <SectionTitle>Tipo de benefício</SectionTitle>
      <div className="grid grid-cols-3 gap-3">
        {tipos.map(t => (
          <RadioCard
            key={t.value}
            checked={form.tipoBeneficio === t.value}
            onChange={() => setForm(f => ({ ...f, tipoBeneficio: t.value }))}
            label={t.label}
            description={t.description}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {form.tipoBeneficio !== 'frete_gratis' && (
          <div>
            <Label>
              {form.tipoBeneficio === 'percentual' ? 'Percentual de desconto' : 'Valor do desconto'}{' '}
              <span className="text-red-400">*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 font-medium">
                {form.tipoBeneficio === 'percentual' ? '%' : 'R$'}
              </span>
              <input
                className="w-full pl-9 pr-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 placeholder:text-slate-400 transition-all"
                placeholder={form.tipoBeneficio === 'percentual' ? '0,00' : '0,00'}
                value={form.valorBeneficio}
                onChange={e => setForm(f => ({ ...f, valorBeneficio: e.target.value }))}
              />
            </div>
          </div>
        )}
        <div>
          <Label>Limite de vouchers <span className="text-red-400">*</span></Label>
          <Input
            type="number"
            min="1"
            placeholder="Ex: 5000"
            value={form.limiteVouchers}
            onChange={e => setForm(f => ({ ...f, limiteVouchers: e.target.value }))}
          />
          <p className="mt-1.5 text-xs text-slate-400">Número máximo de vouchers que serão gerados.</p>
        </div>
      </div>
    </div>
  )
}

function Step4({ form, setForm }: { form: FormData; setForm: React.Dispatch<React.SetStateAction<FormData>> }) {
  const toggleCanal = (canal: string) => {
    setForm(f => ({
      ...f,
      canaisPermitidos: f.canaisPermitidos.includes(canal)
        ? f.canaisPermitidos.filter(c => c !== canal)
        : [...f.canaisPermitidos, canal],
    }))
  }

  return (
    <div className="space-y-6">
      <SectionTitle>Restrições de uso</SectionTitle>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Valor mínimo de compra</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 font-medium">R$</span>
            <input
              className="w-full pl-9 pr-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 placeholder:text-slate-400 transition-all"
              placeholder="0,00"
              value={form.compraMinima}
              onChange={e => setForm(f => ({ ...f, compraMinima: e.target.value }))}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-400">Deixe em branco para não exigir mínimo.</p>
        </div>
        <div>
          <Label>Limite de uso por cliente</Label>
          <Input
            type="number"
            min="1"
            placeholder="Ex: 1"
            value={form.limitePorCliente}
            onChange={e => setForm(f => ({ ...f, limitePorCliente: e.target.value }))}
          />
          <p className="mt-1.5 text-xs text-slate-400">Quantas vezes o mesmo cliente pode usar.</p>
        </div>
      </div>

      <div>
        <Label>Canais permitidos</Label>
        <div className="flex flex-wrap gap-2 mt-1">
          {CANAIS.map(canal => {
            const active = form.canaisPermitidos.includes(canal)
            return (
              <button
                key={canal}
                type="button"
                onClick={() => toggleCanal(canal)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all border ${
                  active
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:text-blue-600'
                }`}
              >
                {active && <IconCheck />}
                {canal}
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-slate-400">Selecione todos os canais onde o voucher pode ser utilizado.</p>
      </div>

      <div>
        <Label>Período de utilização do voucher</Label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-400 mb-1.5">De</p>
            <Input
              type="date"
              value={form.periodoUtilizacaoInicio}
              onChange={e => setForm(f => ({ ...f, periodoUtilizacaoInicio: e.target.value }))}
            />
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1.5">Até</p>
            <Input
              type="date"
              value={form.periodoUtilizacaoFim}
              onChange={e => setForm(f => ({ ...f, periodoUtilizacaoFim: e.target.value }))}
            />
          </div>
        </div>
        <p className="mt-1.5 text-xs text-slate-400">
          Define quando o voucher pode ser resgatado (pode diferir da vigência da campanha).
        </p>
      </div>
    </div>
  )
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-4 py-3 border-b border-slate-100 last:border-0">
      <p className="text-sm text-slate-400 w-44 flex-shrink-0">{label}</p>
      <p className="text-sm font-medium text-slate-900">{value || <span className="text-slate-400 font-normal italic">Não informado</span>}</p>
    </div>
  )
}

function ReviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
        <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
      </div>
      <div className="px-5">{children}</div>
    </div>
  )
}

const mecanicaLabels: Record<string, string> = { valor_minimo: 'Valor mínimo de compra', produto_especifico: 'Produto específico', categoria: 'Categoria de produtos', '': 'Não definido' }
const beneficioLabels = { percentual: 'Percentual (%)', valor_fixo: 'Valor fixo (R$)', frete_gratis: 'Frete grátis' }

function Step5({ form }: { form: FormData }) {
  const { data: bandeiras = [] } = useBandeiras()
  const { data: lojas = [] } = useLojas()
  const nomeBandeira = bandeiras.find((bandeira) => bandeira.id === form.grupoLojasId)?.nome ?? ''
  const nomesLojas = lojas.filter((loja) => form.lojaIds.includes(loja.id)).map((loja) => loja.nome)

  return (
    <div className="space-y-4">
      <SectionTitle>Revisão da campanha</SectionTitle>
      <p className="text-sm text-slate-400 -mt-2 mb-5">Verifique todas as informações antes de enviar para aprovação.</p>

      <ReviewSection title="Informações básicas">
        <ReviewRow label="Nome da campanha" value={form.nomeCampanha} />
        <ReviewRow label="Descrição" value={form.descricao} />
        <ReviewRow label="Data de início" value={form.dataInicio} />
        <ReviewRow label="Data de término" value={form.dataTermino} />
        <ReviewRow label="Benefício" value={form.beneficioCampanha} />
      </ReviewSection>

<<<<<<< HEAD
      <ReviewSection title="Bandeira e lojas">
        <ReviewRow label="Bandeira" value={nomeBandeira} />
        <ReviewRow label="Lojas participantes" value={nomesLojas.length ? nomesLojas.join(', ') : ''} />
      </ReviewSection>

      <ReviewSection title="Mecânica e regras">
        <ReviewRow label="Tipo de mecânica" value={mecanicaLabels[form.tipoMecanica]} />
        <ReviewRow label="Combinação" value={form.combinacaoRegras === 'todas' ? 'Todas as condições' : 'Pelo menos uma condição'} />
        {form.regras.map((r, i) => (
          <ReviewRow key={i} label={`Regra ${i + 1}`} value={getRuleSummary(form.tipoMecanica, r)} />
        ))}
      </ReviewSection>

=======
>>>>>>> origin/developer
      <ReviewSection title="Benefício">
        <ReviewRow label="Tipo" value={beneficioLabels[form.tipoBeneficio]} />
        {form.tipoBeneficio !== 'frete_gratis' && (
          <ReviewRow
            label="Valor do benefício"
            value={form.valorBeneficio ? `${form.tipoBeneficio === 'percentual' ? '' : 'R$ '}${form.valorBeneficio}${form.tipoBeneficio === 'percentual' ? '%' : ''}` : ''}
          />
        )}
        <ReviewRow label="Limite de vouchers" value={form.limiteVouchers} />
      </ReviewSection>

      <ReviewSection title="Regras">
        <ReviewRow label="Tipo de mecânica" value={mecanicaLabels[form.tipoMecanica]} />
        <ReviewRow label="Combinação" value={form.combinacaoRegras === 'todas' ? 'Todas as condições' : 'Pelo menos uma condição'} />
        {form.regras.map((r, i) => (
          <ReviewRow key={i} label={`Regra ${i + 1}`} value={getRuleSummary(form.tipoMecanica, r)} />
        ))}
      </ReviewSection>

      <ReviewSection title="Restrições">
        <ReviewRow label="Compra mínima" value={form.compraMinima ? `R$ ${form.compraMinima}` : 'Sem mínimo'} />
        <ReviewRow label="Limite por cliente" value={form.limitePorCliente || 'Sem limite'} />
        <ReviewRow label="Canais permitidos" value={form.canaisPermitidos.length ? form.canaisPermitidos.join(', ') : ''} />
        <ReviewRow label="Início do uso" value={form.periodoUtilizacaoInicio} />
        <ReviewRow label="Fim do uso" value={form.periodoUtilizacaoFim} />
      </ReviewSection>
    </div>
  )
}

// ─── Campanhas List Page ──────────────────────────────────────────────────────

type CampanhaStatus = 'ativa' | 'agendada' | 'encerrada' | 'aguardando' | 'rascunho'

const STATUS_CONFIG: Record<CampanhaStatus, { label: string; cls: string; dot: string }> = {
  ativa:      { label: 'Ativa',              cls: 'bg-green-50 text-green-700 border-green-200',   dot: 'bg-green-500' },
  agendada:   { label: 'Agendada',           cls: 'bg-amber-50 text-amber-700 border-amber-200',   dot: 'bg-amber-400' },
  encerrada:  { label: 'Encerrada',          cls: 'bg-slate-100 text-slate-400 border-slate-200',  dot: 'bg-slate-400' },
  aguardando: { label: 'Aguardando análise', cls: 'bg-blue-50 text-blue-700 border-blue-200',      dot: 'bg-blue-400' },
  rascunho:   { label: 'Rascunho',           cls: 'bg-slate-50 text-slate-400 border-slate-200',   dot: 'bg-slate-300' },
}

function StatusBadge({ status }: { status: CampanhaStatus }) {
  const cfg = STATUS_CONFIG[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}

const PAGE_SIZE = 5

// F13: campanha "rascunho" só acontece quando o Gestor rejeita a solicitação (ver
// `atualizarStatusCampanha` em ManagerReviewPage) — por isso dá para buscar a justificativa,
// o gestor e a data da decisão pela solicitação com o mesmo `campanha_id`.
function useSolicitacaoPorCampanha() {
  const { data: solicitacoes = [] } = useSolicitacoes()
  const porCampanha = new Map<string, SolicitacaoListaItem>()
  for (const s of solicitacoes) {
    const atual = porCampanha.get(s.campanha_id)
    if (!atual || s.data_solicitacao > atual.data_solicitacao) porCampanha.set(s.campanha_id, s)
  }
  return porCampanha
}

export function CampanhasDashboardPage({ onNovaCampanha }: { onNovaCampanha: () => void }) {
  const { campanhas } = useAppContext()
  const navigate = useNavigate()
  const solicitacaoPorCampanha = useSolicitacaoPorCampanha()
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')
  const [filtroBeneficio, setFiltroBeneficio] = useState('')
  const [filtroDe, setFiltroDe] = useState('')
  const [filtroAte, setFiltroAte] = useState('')
  const [page, setPage] = useState(1)

  const filtered = campanhas.filter(c => {
    const matchBusca = !busca || c.nome.toLowerCase().includes(busca.toLowerCase())
    const matchStatus = !filtroStatus || c.status === filtroStatus
    const matchBeneficio = !filtroBeneficio ||
      (filtroBeneficio === 'percentual' && c.beneficio.includes('%')) ||
      (filtroBeneficio === 'valor_fixo' && c.beneficio.startsWith('R$')) ||
      (filtroBeneficio === 'frete' && c.beneficio.toLowerCase().includes('frete'))
    // As datas demonstrativas vêm no formato DD/MM/AAAA; inputs date usam AAAA-MM-DD.
    const inicioISO = c.inicio.split('/').reverse().join('-')
    const fimISO = c.fim.split('/').reverse().join('-')
    const matchPeriodo = (!filtroDe || fimISO >= filtroDe) && (!filtroAte || inicioISO <= filtroAte)
    return matchBusca && matchStatus && matchBeneficio && matchPeriodo
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const limparFiltros = () => {
    setBusca(''); setFiltroStatus(''); setFiltroBeneficio(''); setFiltroDe(''); setFiltroAte(''); setPage(1)
  }
  const temFiltros = busca || filtroStatus || filtroBeneficio || filtroDe || filtroAte

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 px-4 pb-6 pt-6 sm:flex-row sm:items-center sm:px-8 sm:pt-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Campanhas</h1>
          <p className="text-sm text-slate-400 mt-1">Gerencie e acompanhe as campanhas de vouchers cadastradas.</p>
        </div>
        <button
          type="button"
          onClick={onNovaCampanha}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-sm transition-all flex-shrink-0"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          Nova campanha
        </button>
      </div>

      <div className="space-y-4 px-4 pb-10 sm:px-8">
        {/* Filter bar */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-5 py-4">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Buscar campanha"
                value={busca}
                onChange={e => { setBusca(e.target.value); setPage(1) }}
                className="w-full pl-9 pr-3 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-slate-400 transition-all"
              />
            </div>

            {/* Status dropdown */}
            <div className="relative">
              <select
                value={filtroStatus}
                onChange={e => { setFiltroStatus(e.target.value); setPage(1) }}
                className="appearance-none pl-3 pr-8 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer transition-all min-w-40"
              >
                <option value="">Todos os status</option>
                <option value="ativa">Ativa</option>
                <option value="agendada">Agendada</option>
                <option value="aguardando">Aguardando análise</option>
                <option value="encerrada">Encerrada</option>
                <option value="rascunho">Rascunho</option>
              </select>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"><polyline points="6 9 12 15 18 9" /></svg>
            </div>

            {/* Benefício dropdown */}
            <div className="relative">
              <select
                value={filtroBeneficio}
                onChange={e => { setFiltroBeneficio(e.target.value); setPage(1) }}
                className="appearance-none pl-3 pr-8 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer transition-all min-w-44"
              >
                <option value="">Todos os benefícios</option>
                <option value="percentual">Percentual (%)</option>
                <option value="valor_fixo">Valor fixo (R$)</option>
                <option value="frete">Frete grátis</option>
              </select>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"><polyline points="6 9 12 15 18 9" /></svg>
            </div>

            {/* Period */}
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={filtroDe}
                onChange={e => { setFiltroDe(e.target.value); setPage(1) }}
                className="px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
              />
              <span className="text-slate-400 text-sm">→</span>
              <input
                type="date"
                value={filtroAte}
                onChange={e => { setFiltroAte(e.target.value); setPage(1) }}
                className="px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
              />
            </div>

            {/* Clear */}
            {temFiltros && (
              <button
                type="button"
                onClick={limparFiltros}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all border border-slate-200"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                Limpar filtros
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Campanhas cadastradas</h2>
              <p className="text-xs text-slate-400 mt-0.5">{filtered.length} {filtered.length === 1 ? 'campanha encontrada' : 'campanhas encontradas'}</p>
            </div>
          </div>

          {pageData.length === 0 ? (
            <ScreenState
              type="empty"
              title="Nenhuma campanha encontrada"
              description="Tente ajustar os filtros ou criar uma nova campanha."
            />
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Campanha</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Período</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Benefício</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Vouchers</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((c, idx) => {
                  const pct = c.vouchersTotal > 0 ? Math.round((c.vouchersUsados / c.vouchersTotal) * 100) : 0
                  const solicitacao = solicitacaoPorCampanha.get(String(c.id))
                  return (
                    <tr key={c.id} className={`border-b border-slate-50 hover:bg-blue-50/30 transition-colors ${idx === pageData.length - 1 ? 'border-0' : ''}`}>
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-slate-900 max-w-xs">{c.nome}</p>
                        <p className="text-xs text-slate-400 mt-0.5">ID #{String(c.id).padStart(4, '0')}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-slate-900 whitespace-nowrap">{c.inicio}</p>
                        <p className="text-xs text-slate-400 whitespace-nowrap">{c.fim}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
                          {c.beneficio}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm font-semibold text-slate-900">
                          {c.vouchersUsados.toLocaleString('pt-BR')}
                          <span className="text-slate-400 font-normal"> / {c.vouchersTotal.toLocaleString('pt-BR')}</span>
                        </p>
                        <div className="mt-1.5 h-1.5 w-24 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${c.status === 'encerrada' ? 'bg-slate-300' : 'bg-blue-500'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={c.status} />
                        {/* F13: status "rascunho" sozinho não explica que foi uma rejeição — mostra quem decidiu, quando e por quê. */}
                        {solicitacao?.status === 'Rejeitada' && solicitacao.analise && (
                          <div className="mt-1.5 max-w-[240px]">
                            <StatusSolicitacaoBadge status="Rejeitada" />
                            <p className="mt-1 text-xs text-slate-400">
                              Por {solicitacao.analise.gestor_nome} em {formatDateTime(solicitacao.analise.data_decisao)}
                              {solicitacao.analise.justificativa && (
                                <span className="block italic">"{solicitacao.analise.justificativa}"</span>
                              )}
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/campanhas/${c.id}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 border border-blue-200 hover:bg-blue-50 transition-all"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                          Visualizar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            </div>
          )}

          {/* Pagination */}
          {filtered.length > PAGE_SIZE && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/40">
              <p className="text-xs text-slate-400">
                Exibindo {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} campanhas
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                      p === page ? 'bg-blue-600 text-white' : 'text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Manager Review Page ──────────────────────────────────────────────────────

type DecisaoStatus = 'idle' | 'confirming' | 'rejecting' | 'approved' | 'rejected'

const LIMITE_JUSTIFICATIVA = 500
// "Motivos rápidos" do modal de rejeição do Figma.
const MOTIVOS_RAPIDOS = ['Regras inconsistentes', 'Benefício fora da política', 'Configuração incompleta']

// Valor ausente (null, '' ou `missing`) aparece como "Não informado", como na tela de Revisão do Figma.
function InfoRow({ label, value, highlight, missing }: { label: string; value: React.ReactNode; highlight?: boolean; missing?: boolean }) {
  const vazio = missing || value === null || value === undefined || value === ''
  return (
    <div className="flex items-start gap-4 py-3.5 border-b border-slate-100 last:border-0">
      <p className="text-sm text-slate-400 w-48 flex-shrink-0">{label}</p>
      {vazio ? (
        <p className="text-sm italic text-amber-600">Não informado</p>
      ) : (
        <div className={`text-sm font-medium ${highlight ? 'text-blue-600' : 'text-slate-900'}`}>{value}</div>
      )}
    </div>
  )
}


function InfoCard({ title, children, icon }: { title: string; children: React.ReactNode; icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      </div>
      <div className="px-6">{children}</div>
    </div>
  )
}

function TagPill({ children, color = 'slate' }: { children: React.ReactNode; color?: 'slate' | 'blue' | 'green' }) {
  const cls = {
    slate: 'bg-slate-100 text-slate-900',
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
  }[color]
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${cls}`}>{children}</span>
}

export function ManagerReviewPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { usuario } = useAuthContext()
  const { atualizarCampanha } = useAppContext()
  // Dados completos da solicitação (descrição, regras, restrições e limites) vêm do service da
  // Fila de Aprovação; a decisão também é gravada lá, para a fila refletir o novo status.
  const { data: solicitacao, isLoading, isFetching, isError, error, refetch } = useSolicitacao(id)
  const aprovar = useAprovarSolicitacao()
  const rejeitar = useRejeitarSolicitacao()
  const [decisao, setDecisao] = useState<DecisaoStatus>('idle')
  const [justificativa, setJustificativa] = useState('')
  const [justError, setJustError] = useState(false)
  const [erroDecisao, setErroDecisao] = useState<string | null>(null)

  const gestorNome = usuario?.nome ?? 'Gestor'
  const enviando = aprovar.isPending || rejeitar.isPending

  // Aprovada → campanha publicada automaticamente (US002); rejeitada → não é publicada.
  const atualizarStatusCampanha = (status: 'ativa' | 'rascunho') => {
    const idCampanha = Number(solicitacao?.campanha_id)
    if (!Number.isNaN(idCampanha)) atualizarCampanha(idCampanha, { status })
  }

  const handleRejeitar = () => { setErroDecisao(null); setDecisao('rejecting') }
  const handleCancelarRejeicao = () => { setDecisao('idle'); setJustificativa(''); setJustError(false); setErroDecisao(null) }
  const adicionarMotivo = (motivo: string) => {
    setJustificativa(atual => (atual.trim() ? `${atual.trim()} ${motivo}.` : `${motivo}.`).slice(0, LIMITE_JUSTIFICATIVA))
    setJustError(false)
  }
  const handleConfirmarRejeicao = async () => {
    if (!justificativa.trim()) { setJustError(true); return }
    setErroDecisao(null)
    try {
      await rejeitar.mutateAsync({ id, gestorNome, justificativa })
      atualizarStatusCampanha('rascunho')
      setDecisao('rejected')
    } catch (err) {
      setErroDecisao(mensagemErroDecisao(err))
      // 409: já foi decidida por outro gestor — fecha o modal; a tela recarrega com o resultado.
      if (statusHttp(err) === 409) setDecisao('idle')
    }
  }
  // F12: aprovar pede confirmação antes de publicar a campanha.
  const handleAprovar = () => { setErroDecisao(null); setDecisao('confirming') }
  const handleConfirmarAprovacao = async () => {
    try {
      await aprovar.mutateAsync({ id, gestorNome })
      atualizarStatusCampanha('ativa')
      setDecisao('approved')
    } catch (err) {
      setErroDecisao(mensagemErroDecisao(err))
      setDecisao('idle')
    }
  }

  if (isLoading) {
    return (
      <ScreenState type="loading" title="Carregando solicitação…" />
    )
  }

  if (isError) {
    return (
      <ScreenState
        type="error"
        title="Não foi possível carregar a solicitação"
        description={getErrorMessage(error)}
        onRetry={() => void refetch()}
        retrying={isFetching}
      />
    )
  }

  if (!solicitacao) {
    return (
      <ScreenState
        type="empty"
        title="Solicitação não encontrada"
        action={
          <button
            type="button"
            onClick={() => navigate('/aprovacao')}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Voltar para fila de aprovação
          </button>
        }
      />
    )
  }

  const { beneficio, mecanica, restricoes, analise } = solicitacao
  const pendencias = verificarPendencias(solicitacao)

  const pendente = solicitacao.status === 'Aguardando análise'
  const statusBadge = {
    'Aguardando análise': { cls: 'bg-amber-50 border-amber-200 text-amber-700', dot: 'bg-amber-400 animate-pulse' },
    Aprovada: { cls: 'bg-green-50 border-green-200 text-green-700', dot: 'bg-green-500' },
    Rejeitada: { cls: 'bg-red-50 border-red-200 text-red-700', dot: 'bg-red-500' },
  }[solicitacao.status]
  // "Ver detalhes" na tela de resultado volta para o detalhe, agora só para leitura.
  const verDetalhes = (
    <button
      onClick={() => setDecisao('idle')}
      className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
    >
      Ver detalhes
    </button>
  )

  // Telas de resultado logo após a decisão. Ao abrir uma solicitação já decidida, a página mostra
  // o detalhe completo só para leitura, com a decisão e a justificativa (sem botões; US002).
  if (decisao === 'approved') {
    return (
      <div className="flex-1 flex items-center justify-center px-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Solicitação aprovada</h2>
          <p className="text-sm text-slate-400 mb-1">A campanha <strong className="text-slate-900">"{solicitacao.campanha_nome}"</strong> foi aprovada.</p>
          <p className="text-sm text-slate-400 mb-1">O status foi atualizado para <span className="font-semibold text-green-600">Ativa</span>. O administrador responsável será notificado.</p>
          {analise && (
            <p className="text-xs text-slate-400 mb-6">Analisada por {analise.gestor_nome} em {formatDateTime(analise.data_decisao)}.</p>
          )}
          {erroDecisao && <p className="mb-6 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">{erroDecisao}</p>}
          <div className="flex justify-center gap-3">
            <button
              onClick={() => navigate('/aprovacao')}
              className="px-5 py-2.5 rounded-lg border border-slate-200 text-slate-900 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Voltar à fila de aprovação
            </button>
            {verDetalhes}
          </div>
        </div>
      </div>
    )
  }

  if (decisao === 'rejected') {
    return (
      <div className="flex-1 flex items-center justify-center px-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-5">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Solicitação rejeitada</h2>
          <p className="text-sm text-slate-400 mb-1">A campanha <strong className="text-slate-900">"{solicitacao.campanha_nome}"</strong> foi rejeitada.</p>
          <p className="text-sm text-slate-400 mb-1">O administrador responsável será notificado com a justificativa informada.</p>
          {analise && (
            <p className="text-xs text-slate-400 mb-6">
              Analisada por {analise.gestor_nome} em {formatDateTime(analise.data_decisao)}.
              {analise.justificativa && <> Justificativa: "{analise.justificativa}"</>}
            </p>
          )}
          {erroDecisao && <p className="mb-6 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">{erroDecisao}</p>}
          <div className="flex justify-center gap-3">
            <button
              onClick={() => navigate('/aprovacao')}
              className="px-5 py-2.5 rounded-lg border border-slate-200 text-slate-900 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Voltar à fila de aprovação
            </button>
            {verDetalhes}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Page header */}
      <div className="px-8 pt-8 pb-6">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
          <span>Fila de aprovação</span>
          <IconChevronRight />
          <span className="text-slate-900 font-medium">{pendente ? 'Analisar solicitação' : 'Detalhes da solicitação'}</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {pendente ? 'Analisar solicitação de campanha' : 'Detalhes da solicitação'}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {pendente ? 'Revise os dados da campanha antes de tomar uma decisão.' : 'Solicitação já analisada. Confira os dados e a decisão registrada.'}
            </p>
          </div>
          <div className="flex-shrink-0 mt-1">
            <span className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold ${statusBadge.cls}`}>
              <span className={`w-2 h-2 rounded-full ${statusBadge.dot}`} />
              {solicitacao.status}
            </span>
          </div>
        </div>
      </div>

      {/* Content grid */}
      <div className="px-8 pb-10 space-y-4 max-w-4xl">

        {/* Aviso de configuração faltando */}
        {pendencias.length > 0 && (
          <div role="alert" className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" className="flex-shrink-0 mt-0.5">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <div className="text-amber-900">
              <p className="text-sm font-semibold">
                {pendencias.length === 1 ? 'Falta 1 configuração nesta campanha' : `Faltam ${pendencias.length} configurações nesta campanha`}
              </p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-sm">
                {pendencias.map(p => (
                  <li key={`${p.secao}-${p.campo}`}><span className="font-medium">{p.secao}:</span> {p.campo}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 1. Informações da campanha */}
        <InfoCard
          title="Informações da campanha"
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
            </svg>
          }
        >
          <InfoRow label="Nome da campanha" value={solicitacao.campanha_nome} highlight />
          <InfoRow label="Descrição" value={solicitacao.descricao} />
          <InfoRow label="Data de início" value={formatarDataIso(solicitacao.periodo_inicio)} />
          <InfoRow label="Data de término" value={formatarDataIso(solicitacao.periodo_fim)} />
          <InfoRow
            label="Administrador responsável"
            value={
              <span className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center text-xs font-semibold flex-shrink-0">{iniciais(solicitacao.administrador_nome)}</span>
                {solicitacao.administrador_nome}
              </span>
            }
          />
          <InfoRow label="Data da solicitação" value={formatarDataIso(solicitacao.data_solicitacao)} />
        </InfoCard>

        {/* 2. Benefício */}
        <InfoCard
          title="Benefício"
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          }
        >
          <InfoRow label="Tipo de benefício" value={beneficio.tipo && <TagPill color="blue">{beneficio.tipo}</TagPill>} />
          {beneficio.tipo !== 'Frete grátis' && <InfoRow label="Valor do benefício" value={beneficio.valor} />}
          <InfoRow
            label="Limite de vouchers"
            value={solicitacao.limite_vouchers && `${solicitacao.limite_vouchers.toLocaleString('pt-BR')} vouchers`}
          />
        </InfoCard>

        {/* 3. Mecânica e regras */}
        <InfoCard
          title="Mecânica e regras"
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          }
        >
          <InfoRow label="Tipo de mecânica" value={mecanica.tipo} />
          {mecanica.segmento_cliente && (
            <InfoRow label="Segmento de cliente" value={<TagPill color="blue">{mecanica.segmento_cliente}</TagPill>} />
          )}
          <InfoRow
            label="Condições configuradas"
            missing={mecanica.condicoes.length === 0}
            value={
              <>
                <ol className="space-y-1.5">
                  {mecanica.condicoes.map((condicao, i) => (
                    <li key={condicao} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-[11px] font-semibold flex-shrink-0">{i + 1}</span>
                      {condicao}
                    </li>
                  ))}
                </ol>
                {mecanica.condicoes.length > 1 && (
                  <p className="mt-2 text-xs font-normal text-slate-400">
                    Combinação: {mecanica.combinacao === 'todas' ? 'todas as condições devem ser atendidas' : 'basta atender a uma das condições'}
                  </p>
                )}
              </>
            }
          />
        </InfoCard>

        {/* 4. Restrições de uso */}
        <InfoCard
          title="Restrições de uso"
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          }
        >
          <InfoRow
            label="Compra mínima"
            value={restricoes.compra_minima ? restricoes.compra_minima.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Sem mínimo'}
          />
          <InfoRow
            label="Limite por cliente"
            value={restricoes.limite_por_cliente
              ? `${restricoes.limite_por_cliente} ${restricoes.limite_por_cliente === 1 ? 'utilização' : 'utilizações'}`
              : 'Sem limite'}
          />
          <InfoRow
            label="Canal permitido"
            missing={restricoes.canais.length === 0}
            value={
              <span className="flex flex-wrap gap-1.5">
                {restricoes.canais.map(canal => <TagPill key={canal}>{canal}</TagPill>)}
              </span>
            }
          />
          <InfoRow
            label="Período de utilização"
            missing={!restricoes.uso_inicio || !restricoes.uso_fim}
            value={
              restricoes.uso_inicio && restricoes.uso_fim && (
                <span className="text-slate-900">
                  {formatarDataIso(restricoes.uso_inicio)} <span className="text-slate-400 font-normal mx-1">→</span> {formatarDataIso(restricoes.uso_fim)}
                </span>
              )
            }
          />
        </InfoCard>

        {/* 5. Decisão */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Decisão sobre a solicitação</h3>
          </div>

          <div className="px-6 py-5">
            {erroDecisao && (
              <p className="mb-4 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-xs text-red-700">{erroDecisao}</p>
            )}

            {/* Já decidida: mostra o resultado e a justificativa, sem botões (só pode decidir "Aguardando análise"). */}
            {!pendente && (
              <div className="space-y-4">
                <p className="text-sm text-slate-900">
                  {solicitacao.status === 'Aprovada'
                    ? 'Solicitação aprovada. A campanha foi publicada automaticamente.'
                    : 'Solicitação rejeitada. A campanha não foi publicada.'}
                </p>
                <DecisaoInfo status={solicitacao.status} analise={analise} />
                <button
                  onClick={() => navigate('/aprovacao')}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-900 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  Voltar à fila de aprovação
                </button>
              </div>
            )}

            {/* F12: botões só existem enquanto a solicitação está "Aguardando análise". */}
            {pendente && (
              <>
                <p className="text-sm text-slate-400 mb-5">
                  Após revisar todos os dados, selecione uma das ações abaixo. A decisão será registrada e o administrador responsável será notificado.
                </p>
                {/* US004/US005: campanha com configuração faltando não pode ser publicada, e aprovar publica (US002). */}
                {pendencias.length > 0 && (
                  <p className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">
                    A aprovação está bloqueada porque a campanha tem configurações faltando. Rejeite informando o que precisa ser ajustado.
                  </p>
                )}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleRejeitar}
                    disabled={enviando}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all disabled:opacity-50"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    Rejeitar solicitação
                  </button>
                  <button
                    type="button"
                    onClick={handleAprovar}
                    disabled={enviando || pendencias.length > 0}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                    {aprovar.isPending ? 'Aprovando…' : 'Aprovar solicitação'}
                  </button>
                </div>
              </>
            )}
            {/* F12: rejeitar abre um modal com justificativa obrigatória (Figma: "Rejeição de solicitação - Modal"). */}
            <Modal open={decisao === 'rejecting'} onClose={handleCancelarRejeicao} title="Rejeitar solicitação">
              <div className="space-y-5">
                <p className="text-sm text-slate-400">
                  Esta ação é irreversível. O administrador responsável será notificado com o motivo informado.
                </p>

                <div>
                  <p className="text-sm font-medium text-slate-900 mb-2">Motivos rápidos (opcional)</p>
                  <div className="flex flex-wrap gap-2">
                    {MOTIVOS_RAPIDOS.map(motivo => (
                      <button
                        key={motivo}
                        type="button"
                        onClick={() => adicionarMotivo(motivo)}
                        className="px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 hover:border-red-200 hover:text-red-600 transition-colors"
                      >
                        {motivo}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="justificativa-rejeicao" className="block text-sm font-medium text-slate-900 mb-1.5">
                    Motivo da rejeição <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    id="justificativa-rejeicao"
                    rows={4}
                    maxLength={LIMITE_JUSTIFICATIVA}
                    value={justificativa}
                    onChange={e => { setJustificativa(e.target.value); if (e.target.value.trim()) setJustError(false) }}
                    placeholder="Descreva o motivo da rejeição desta campanha..."
                    className={`w-full px-3 py-2.5 text-sm text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-400/30 focus:border-red-400 placeholder:text-slate-400 transition-all resize-none ${
                      justError ? 'border-red-400 bg-red-50' : 'border-slate-200'
                    }`}
                  />
                  <div className="mt-1 flex items-start justify-between gap-3">
                    {justError ? (
                      <p className="text-xs text-red-500">A justificativa é obrigatória para rejeitar a solicitação.</p>
                    ) : <span />}
                    <p className="text-xs text-slate-400 flex-shrink-0">{justificativa.length} / {LIMITE_JUSTIFICATIVA} caracteres</p>
                  </div>
                </div>

                {erroDecisao && (
                  <p className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-xs text-red-700">{erroDecisao}</p>
                )}

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={handleCancelarRejeicao}
                    disabled={rejeitar.isPending}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-200 text-slate-900 hover:bg-slate-50 transition-colors disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmarRejeicao}
                    disabled={rejeitar.isPending}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-red-600 text-white hover:bg-red-700 shadow-sm transition-all disabled:opacity-50"
                  >
                    {rejeitar.isPending ? 'Rejeitando…' : 'Confirmar rejeição'}
                  </button>
                </div>
              </div>
            </Modal>

            {/* F12: aprovar pede confirmação, porque a aprovação publica a campanha automaticamente (US002). */}
            <ConfirmDialog
              open={decisao === 'confirming'}
              title="Aprovar solicitação"
              message={`Ao aprovar, a campanha "${solicitacao.campanha_nome}" será publicada automaticamente e ficará disponível aos clientes. Deseja continuar?`}
              confirmLabel="Aprovar e publicar"
              loading={aprovar.isPending}
              onConfirm={handleConfirmarAprovacao}
              onCancel={() => setDecisao('idle')}
            />
          </div>
        </div>
      </div>
    </div>
  )
}



/** Página de criação integrada ao React Router do projeto original. */
export function NovaCampanhaDashboardPage() {
  const navigate = useNavigate()
  const { adicionarCampanha, adicionarSolicitacao } = useAppContext()
  const { showToast } = useToast()
  const [currentStep, setCurrentStep] = useState<StepId>(1)
  const [form, setForm] = useState<FormData>(initialForm)
  const [submitted, setSubmitted] = useState(false)
  const [errosValidacao, setErrosValidacao] = useState<string[]>([])
  const [rascunhoRestaurado, setRascunhoRestaurado] = useState(false)

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(DRAFT_STORAGE_KEY)
      if (!salvo) return

      const rascunho: unknown = JSON.parse(salvo)
      if (
        typeof rascunho !== 'object' ||
        rascunho === null ||
        !('form' in rascunho) ||
        !('currentStep' in rascunho) ||
        !isFormData(rascunho.form) ||
        typeof rascunho.currentStep !== 'number' ||
        !Number.isInteger(rascunho.currentStep) ||
        rascunho.currentStep < 1 ||
        rascunho.currentStep > 5
      ) {
        throw new Error('O rascunho salvo está inválido.')
      }

      setForm(rascunho.form)
      setCurrentStep(rascunho.currentStep as StepId)
      setRascunhoRestaurado(true)
      showToast('Rascunho recuperado. Você pode continuar de onde parou.')
    } catch {
      showToast('Não foi possível recuperar o rascunho salvo neste navegador.', 'error')
    }
  }, [showToast])

  const goNext = () => {
    const erros = validarPasso(form, currentStep)
    setErrosValidacao(erros)
    if (erros.length > 0) return
    setCurrentStep((step) => Math.min(5, step + 1) as StepId)
  }
  const goBack = () => {
    setErrosValidacao([])
    setCurrentStep((step) => Math.max(1, step - 1) as StepId)
  }
  const goToCampanhas = () => navigate('/campanhas')

  const handleSalvarRascunho = () => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ form, currentStep }))
      setRascunhoRestaurado(true)
      showToast('Rascunho salvo neste navegador.')
    } catch {
      showToast('Não foi possível salvar o rascunho neste navegador.', 'error')
    }
  }

  const handleNovaCampanha = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY)
    } catch {
      showToast('Não foi possível remover o rascunho salvo.', 'error')
    }
    setForm(initialForm)
    setCurrentStep(1)
    setErrosValidacao([])
    setRascunhoRestaurado(false)
    setSubmitted(false)
  }

  const handleSubmit = () => {
    for (const passo of [1, 2, 3, 4] as const) {
      const erros = validarPasso(form, passo)
      if (erros.length > 0) {
        setCurrentStep(passo)
        setErrosValidacao(erros)
        return
      }
    }

    const novaCampanha = {
      nome: form.nomeCampanha,
      inicio: form.dataInicio.split('-').reverse().join('/'),
      fim: form.dataTermino.split('-').reverse().join('/'),
      beneficio: form.beneficioCampanha,
      vouchersUsados: 0,
      vouchersTotal: parseInt(form.limiteVouchers) || 0,
      status: 'aguardando' as const,
      grupoLojasId: form.grupoLojasId,
      lojaIds: form.lojaIds,
    }

    adicionarCampanha(novaCampanha)

    adicionarSolicitacao({
      nome: form.nomeCampanha,
      beneficio: form.beneficioCampanha,
      solicitante: 'Bruna Costa',
      enviadaEm: new Date().toLocaleDateString('pt-BR'),
    })

    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY)
    } catch {
      showToast('Campanha enviada, mas não foi possível remover o rascunho local.', 'error')
    }
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="flex min-h-full items-center justify-center p-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">✓</div>
          <h1 className="mb-2 text-xl font-semibold text-slate-900">Campanha enviada!</h1>
          <p className="mb-6 text-sm text-slate-400">A campanha <strong className="text-slate-900">{form.nomeCampanha || 'Nova campanha'}</strong> foi encaminhada para análise.</p>
          <div className="flex justify-center gap-3">
            <button onClick={goToCampanhas} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50">Ver campanhas</button>
            <button onClick={handleNovaCampanha} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">Nova campanha</button>
          </div>
        </div>
      </div>
    )
  }

  const descriptions: Record<StepId, string> = {
    1: 'Informe os dados básicos e o período de vigência da campanha.',
    2: 'Escolha o tipo e o valor do benefício que será concedido ao cliente.',
    3: 'Defina as condições para que o cliente receba o benefício.',
    4: 'Defina restrições de uso para controlar a elegibilidade e o alcance dos vouchers.',
    5: 'Revise todas as informações antes de enviar a campanha para aprovação.',
  }

  return (
    <div className="flex min-h-full flex-col" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="px-6 pb-5 pt-8 md:px-8">
        <div className="mb-3 flex items-center gap-2 text-xs text-slate-400">
          <button onClick={goToCampanhas} className="hover:text-slate-900">Campanhas</button>
          <IconChevronRight />
          <span className="font-medium text-slate-900">Nova campanha</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Nova campanha</h1>
        <p className="mt-1 text-sm text-slate-400">{descriptions[currentStep]}</p>
      </div>

      <div className="px-6 pb-6 md:px-8">
        <div className="flex flex-wrap items-center gap-y-3 rounded-2xl border border-white/70 bg-white/70 px-5 py-4">
          {STEPS.map((step, index) => {
            const done = currentStep > step.id
            const active = currentStep === step.id
            return <div key={step.id} className="flex min-w-[150px] flex-1 items-center">
              <div className="flex items-center gap-2">
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${done || active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{done ? <IconCheck /> : step.id}</div>
                <span className={`text-xs font-medium ${active ? 'text-blue-600' : done ? 'text-slate-900' : 'text-slate-400'}`}>{step.label}</span>
              </div>
              {index < STEPS.length - 1 && <div className={`mx-3 hidden h-px flex-1 md:block ${done ? 'bg-blue-400' : 'bg-slate-200'}`} />}
            </div>
          })}
        </div>
      </div>

      <div className="flex-1 px-6 pb-36 md:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm md:p-8">
          {currentStep === 1 && <Step1 form={form} setForm={setForm} />}
          {currentStep === 2 && <Step3 form={form} setForm={setForm} />}
          {currentStep === 3 && <Step2 form={form} setForm={setForm} />}
          {currentStep === 4 && <Step4 form={form} setForm={setForm} />}
          {currentStep === 5 && <Step5 form={form} />}
        </div>
        {rascunhoRestaurado && (
          <p className="mx-auto mt-3 max-w-3xl text-xs text-slate-400">
            Rascunho salvo neste navegador. Salve novamente para guardar as próximas alterações.
          </p>
        )}
        {errosValidacao.length > 0 && (
          <div
            role="alert"
            className="mx-auto mt-4 max-w-3xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <p className="font-semibold">Revise esta etapa antes de continuar:</p>
            <ul className="mt-1 list-inside list-disc">
              {errosValidacao.map((erro) => <li key={erro}>{erro}</li>)}
            </ul>
          </div>
        )}
        {currentStep === 5 && <div className="mx-auto mt-4 flex max-w-3xl items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"><IconInfo /><p>Após o envio, a campanha ficará aguardando análise. A decisão ainda não será persistida em um servidor.</p></div>}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 px-6 py-4 backdrop-blur md:left-56 md:px-8">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={goToCampanhas} className="px-3 py-2.5 text-sm font-medium text-slate-400 hover:text-slate-900">Cancelar</button>
          <div className="flex items-center gap-2">
            {currentStep > 1 && <button type="button" onClick={goBack} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50">Voltar</button>}
            <button type="button" onClick={handleSalvarRascunho} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50">Salvar rascunho</button>
            {currentStep < 5 ? <button type="button" onClick={goNext} className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">Próximo <IconChevronRight /></button> : <button type="button" onClick={handleSubmit} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">Enviar para aprovação</button>}
          </div>
        </div>
      </div>
    </div>
  )
}
