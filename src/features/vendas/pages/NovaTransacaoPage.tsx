import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Plus, Trash2, CheckCircle2, XCircle, AlertCircle, RefreshCw } from 'lucide-react'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatCurrency } from '@/lib/utils'
import { inputClass, selectClass, FieldLabel, FieldError } from '@/components/common/form'
import { listarLojas } from '@/features/lojas/services/lojas.service'
import { listarCanais } from '@/features/canais/services/canais.service'
import {
  registrarTransacao,
  criarOuSincronizarCliente,
  type ItemTransacaoRequest,
  type TransacaoResponse,
} from '../services/transacoes.service'

function gerarUUID(): string {
  return crypto.randomUUID()
}

interface ItemForm {
  key: string
  produto_id: string
  descricao: string
  quantidade: string
  valor_unitario: string
}

function itemVazio(): ItemForm {
  return { key: gerarUUID(), produto_id: gerarUUID(), descricao: '', quantidade: '1', valor_unitario: '' }
}

function totalItens(itens: ItemForm[]): number {
  return itens.reduce((acc, it) => {
    const q = parseInt(it.quantidade) || 0
    const v = parseFloat(it.valor_unitario.replace(',', '.')) || 0
    return acc + q * v
  }, 0)
}

type Etapa = 'form' | 'resultado'

export default function NovaTransacaoPage() {
  const { showToast } = useToast()

  const { data: lojas = [] } = useQuery({ queryKey: ['lojas'], queryFn: listarLojas })
  const { data: canais = [] } = useQuery({ queryKey: ['canais'], queryFn: listarCanais })

  // Dados do cliente
  const [cpf, setCpf] = useState('')
  const [nomeCliente, setNomeCliente] = useState('')
  const [clienteId, setClienteId] = useState('')
  const [clienteResolvido, setClienteResolvido] = useState(false)
  const [erroCliente, setErroCliente] = useState('')
  const [buscandoCliente, setBuscandoCliente] = useState(false)

  // Dados da venda
  const [vendaId, setVendaId] = useState(() => gerarUUID())
  const [lojaId, setLojaId] = useState('')
  const [canalId, setCanalId] = useState('')
  const [codigoVoucher, setCodigoVoucher] = useState('')
  const [itens, setItens] = useState<ItemForm[]>([itemVazio()])

  // Erros de validação
  const [erros, setErros] = useState<Record<string, string>>({})

  // Resultado
  const [etapa, setEtapa] = useState<Etapa>('form')
  const [resultado, setResultado] = useState<TransacaoResponse | null>(null)

  async function resolverCliente() {
    const cpfLimpo = cpf.replace(/\D/g, '')
    if (cpfLimpo.length !== 11) {
      setErroCliente('CPF deve ter 11 dígitos.')
      return
    }
    if (!nomeCliente.trim()) {
      setErroCliente('Informe o nome do cliente.')
      return
    }
    setErroCliente('')
    setBuscandoCliente(true)
    try {
      const cliente = await criarOuSincronizarCliente(cpfLimpo, nomeCliente.trim())
      setClienteId(cliente.id)
      setClienteResolvido(true)
      showToast(`Cliente ${cliente.nome} identificado.`)
    } catch (err) {
      setErroCliente(getErrorMessage(err, 'Não foi possível identificar o cliente.'))
    } finally {
      setBuscandoCliente(false)
    }
  }

  function adicionarItem() {
    setItens((prev) => [...prev, itemVazio()])
  }

  function removerItem(key: string) {
    setItens((prev) => prev.filter((it) => it.key !== key))
  }

  function atualizarItem(key: string, campo: keyof Omit<ItemForm, 'key'>, valor: string) {
    setItens((prev) => prev.map((it) => (it.key === key ? { ...it, [campo]: valor } : it)))
  }

  function validar(): boolean {
    const e: Record<string, string> = {}
    if (!clienteResolvido) e.cliente = 'Identifique o cliente antes de continuar.'
    if (!lojaId) e.loja = 'Selecione uma loja.'
    if (!canalId) e.canal = 'Selecione um canal.'
    if (itens.length === 0) e.itens = 'Adicione pelo menos um item.'
    itens.forEach((it, idx) => {
      if (!it.descricao.trim() && !it.produto_id) return
      const q = parseInt(it.quantidade)
      const v = parseFloat(it.valor_unitario.replace(',', '.'))
      if (!q || q < 1) e[`item_qtd_${idx}`] = 'Quantidade inválida.'
      if (!v || v <= 0) e[`item_val_${idx}`] = 'Valor inválido.'
    })
    setErros(e)
    return Object.keys(e).length === 0
  }

  const mutation = useMutation({
    mutationFn: () => {
      const itensMapeados: ItemTransacaoRequest[] = itens.map((it) => ({
        produto_id: it.produto_id || gerarUUID(),
        descricao: it.descricao.trim() || null,
        quantidade: parseInt(it.quantidade) || 1,
        valor_unitario: parseFloat(it.valor_unitario.replace(',', '.')) || 0,
      }))
      return registrarTransacao({
        cliente_id: clienteId,
        venda_id: vendaId,
        loja_id: lojaId,
        canal_id: canalId,
        codigo_voucher: codigoVoucher.trim() || null,
        itens: itensMapeados,
      })
    },
    onSuccess: (data) => {
      setResultado(data)
      setEtapa('resultado')
    },
    onError: (err) => {
      showToast(getErrorMessage(err, 'Erro ao registrar a venda.'), 'error')
    },
  })

  function submeter() {
    if (validar()) mutation.mutate()
  }

  function novaVenda() {
    setCpf('')
    setNomeCliente('')
    setClienteId('')
    setClienteResolvido(false)
    setVendaId(gerarUUID())
    setLojaId('')
    setCanalId('')
    setCodigoVoucher('')
    setItens([itemVazio()])
    setErros({})
    setResultado(null)
    setEtapa('form')
  }

  if (etapa === 'resultado' && resultado) {
    const voucherAceito = resultado.voucher?.aceito
    const temVoucher = !!resultado.voucher

    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Nova Venda</h1>
          <p className="mt-1 text-sm text-slate-500">Resultado do registro da transação.</p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={22} className="text-emerald-500" />
              <div>
                <p className="text-sm font-semibold text-slate-800">Venda registrada com sucesso</p>
                <p className="mt-0.5 text-xs text-slate-400">ID: {resultado.id}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px bg-slate-100 md:grid-cols-4">
            {[
              { label: 'Valor total', value: formatCurrency(resultado.valor_total) },
              { label: 'Desconto', value: formatCurrency(resultado.desconto) },
              { label: 'Valor final', value: formatCurrency(resultado.valor_final) },
              { label: 'Status', value: resultado.status },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white px-6 py-4">
                <p className="text-xs text-slate-400">{label}</p>
                <p className="mt-1 text-base font-semibold text-slate-800">{value}</p>
              </div>
            ))}
          </div>

          {temVoucher && (
            <div className="border-t border-slate-100 px-6 py-4">
              <div className="flex items-start gap-3">
                {voucherAceito ? (
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
                )}
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    Voucher <span className="font-mono text-slate-900">{resultado.voucher!.codigo}</span>{' '}
                    {voucherAceito ? (
                      <span className="text-emerald-600">aplicado com sucesso</span>
                    ) : (
                      <span className="text-red-600">rejeitado</span>
                    )}
                  </p>
                  {!voucherAceito && resultado.voucher!.motivos.length > 0 && (
                    <ul className="mt-1 space-y-0.5">
                      {resultado.voucher!.motivos.map((m) => (
                        <li key={m.codigo} className="text-xs text-slate-500">
                          {m.mensagem}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 px-6 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Itens</p>
            <div className="divide-y divide-slate-50">
              {resultado.itens.map((it, idx) => (
                <div key={idx} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm text-slate-700">{it.descricao || `Produto ${idx + 1}`}</p>
                    <p className="text-xs text-slate-400">
                      {it.quantidade}× {formatCurrency(it.valor_unitario)}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-slate-800">{formatCurrency(it.valor_total)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={novaVenda}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition-all hover:border-blue-200 hover:text-blue-600"
        >
          <RefreshCw size={14} />
          Registrar nova venda
        </button>
      </div>
    )
  }

  const total = totalItens(itens)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Nova Venda</h1>
        <p className="mt-1 text-sm text-slate-500">Registre uma transação de compra.</p>
      </div>

      {/* Cliente */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-800">1. Identificação do cliente</h2>
        </div>
        <div className="p-6">
          {clienteResolvido ? (
            <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span className="text-sm font-medium text-emerald-800">
                  {nomeCliente} — CPF {cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => { setClienteResolvido(false); setClienteId('') }}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                Alterar
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel>CPF</FieldLabel>
                <input
                  type="text"
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  maxLength={14}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Nome do cliente</FieldLabel>
                <input
                  type="text"
                  placeholder="Nome completo"
                  value={nomeCliente}
                  onChange={(e) => setNomeCliente(e.target.value)}
                  className={inputClass}
                />
              </div>
              {erroCliente && (
                <div className="sm:col-span-2">
                  <FieldError message={erroCliente} />
                </div>
              )}
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={resolverCliente}
                  disabled={buscandoCliente}
                  className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-slate-700 disabled:opacity-50"
                >
                  {buscandoCliente ? 'Identificando…' : 'Identificar cliente'}
                </button>
              </div>
            </div>
          )}
          {erros.cliente && <FieldError message={erros.cliente} />}
        </div>
      </div>

      {/* Dados da venda */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-800">2. Dados da venda</h2>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div>
            <FieldLabel>ID da venda (externo)</FieldLabel>
            <div className="flex gap-2">
              <input
                type="text"
                value={vendaId}
                onChange={(e) => setVendaId(e.target.value)}
                className={`${inputClass} font-mono text-xs`}
              />
              <button
                type="button"
                title="Gerar novo ID"
                onClick={() => setVendaId(gerarUUID())}
                className="shrink-0 rounded-lg border border-slate-200 px-3 text-slate-400 hover:text-slate-600"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          <div>
            <FieldLabel>Código do voucher (opcional)</FieldLabel>
            <input
              type="text"
              placeholder="Ex.: RSIV-ABCD1234"
              value={codigoVoucher}
              onChange={(e) => setCodigoVoucher(e.target.value.toUpperCase())}
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel>Loja</FieldLabel>
            <select value={lojaId} onChange={(e) => setLojaId(e.target.value)} className={selectClass}>
              <option value="">Selecione uma loja</option>
              {lojas.map((l) => (
                <option key={l.id} value={l.id}>{l.nome}</option>
              ))}
            </select>
            <FieldError message={erros.loja} />
          </div>

          <div>
            <FieldLabel>Canal de venda</FieldLabel>
            <select value={canalId} onChange={(e) => setCanalId(e.target.value)} className={selectClass}>
              <option value="">Selecione um canal</option>
              {canais.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
            <FieldError message={erros.canal} />
          </div>
        </div>
      </div>

      {/* Itens */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-800">3. Itens da compra</h2>
          <button
            type="button"
            onClick={adicionarItem}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-200 hover:text-blue-600"
          >
            <Plus size={13} />
            Adicionar item
          </button>
        </div>

        <div className="divide-y divide-slate-50 px-6">
          {itens.map((it, idx) => (
            <div key={it.key} className="grid gap-3 py-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <FieldLabel>Descrição</FieldLabel>
                <input
                  type="text"
                  placeholder="Descrição do produto"
                  value={it.descricao}
                  onChange={(e) => atualizarItem(it.key, 'descricao', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel>Qtd.</FieldLabel>
                <input
                  type="number"
                  min="1"
                  value={it.quantidade}
                  onChange={(e) => atualizarItem(it.key, 'quantidade', e.target.value)}
                  className={inputClass}
                />
                <FieldError message={erros[`item_qtd_${idx}`]} />
              </div>
              <div className="sm:col-span-3">
                <FieldLabel>Valor unit. (R$)</FieldLabel>
                <input
                  type="text"
                  placeholder="0,00"
                  value={it.valor_unitario}
                  onChange={(e) => atualizarItem(it.key, 'valor_unitario', e.target.value)}
                  className={inputClass}
                />
                <FieldError message={erros[`item_val_${idx}`]} />
              </div>
              <div className="flex items-end sm:col-span-2">
                <button
                  type="button"
                  onClick={() => removerItem(it.key)}
                  disabled={itens.length === 1}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-all hover:border-red-200 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
          {erros.itens && (
            <div className="pb-4">
              <FieldError message={erros.itens} />
            </div>
          )}
        </div>

        {total > 0 && (
          <div className="flex justify-end border-t border-slate-100 bg-slate-50/40 px-6 py-3">
            <p className="text-sm font-semibold text-slate-700">
              Total estimado: <span className="text-slate-900">{formatCurrency(total)}</span>
            </p>
          </div>
        )}
      </div>

      {/* Ações */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={submeter}
          disabled={mutation.isPending}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 disabled:opacity-50"
        >
          {mutation.isPending ? 'Registrando…' : 'Registrar venda'}
        </button>
        {mutation.isError && (
          <div className="flex items-center gap-1.5 text-sm text-red-600">
            <AlertCircle size={15} />
            {getErrorMessage(mutation.error)}
          </div>
        )}
      </div>
    </div>
  )
}
