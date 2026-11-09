import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Plus, Trash2, CheckCircle2, XCircle, RefreshCw } from 'lucide-react'
import { useToast } from '@/components/common/ToastProvider'
import { Card, InfoGrid } from '@/components/common/Card'
import { PageHeader } from '@/components/common/PageHeader'
import { ErroConsulta } from '@/components/common/ErroConsulta'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  btnPrimary,
  btnSecondary,
  btnSmallDanger,
  btnSmallEdit,
  FieldError,
  FieldLabel,
  inputClass,
  selectClass,
} from '@/components/common/form'
import { getErrorMessage } from '@/lib/api-error'
import {
  ehUuid,
  formatCpf,
  formatCurrency,
  mascararCpf,
  parseDecimalBR,
  somenteDigitos,
} from '@/lib/utils'
import { useCanais, useLojas } from '@/hooks/useCadastros'
import {
  registrarTransacao,
  buscarClientePorCpf,
  criarOuSincronizarCliente,
  type ItemTransacaoRequest,
  type TransacaoResponse,
} from '../services/transacoes.service'

interface ItemForm {
  key: string
  produtoId: string
  categoriaId: string
  descricao: string
  quantidade: string
  valorUnitario: string
}

const novoItem = (): ItemForm => ({
  key: crypto.randomUUID(),
  produtoId: crypto.randomUUID(),
  categoriaId: '',
  descricao: '',
  quantidade: '1',
  valorUnitario: '',
})

// Soma em centavos para não acumular erro de ponto flutuante.
function totalEmCentavos(itens: ItemForm[]): number {
  return itens.reduce((acc, it) => {
    const qtd = Number.parseInt(it.quantidade, 10) || 0
    const valor = parseDecimalBR(it.valorUnitario) ?? 0
    return acc + qtd * Math.round(valor * 100)
  }, 0)
}

export default function NovaTransacaoPage() {
  const { showToast } = useToast()
  const lojasQuery = useLojas()
  const canaisQuery = useCanais()
  const lojas = lojasQuery.data ?? []
  const canais = canaisQuery.data ?? []

  const [cpf, setCpf] = useState('')
  const [nomeCliente, setNomeCliente] = useState('')
  const [clienteId, setClienteId] = useState('')
  const [erroCliente, setErroCliente] = useState('')
  const [buscandoCliente, setBuscandoCliente] = useState(false)

  const [vendaId, setVendaId] = useState<string>(() => crypto.randomUUID())
  const [lojaId, setLojaId] = useState('')
  const [canalId, setCanalId] = useState('')
  const [codigoVoucher, setCodigoVoucher] = useState('')
  const [itens, setItens] = useState<ItemForm[]>([novoItem()])
  const [mostrarIds, setMostrarIds] = useState(false)

  const [erros, setErros] = useState<Record<string, string>>({})
  const [resultado, setResultado] = useState<TransacaoResponse | null>(null)

  const clienteResolvido = clienteId !== ''

  async function identificarCliente() {
    const cpfLimpo = somenteDigitos(cpf)
    if (cpfLimpo.length !== 11) return setErroCliente('O CPF deve ter 11 dígitos.')

    setErroCliente('')
    setBuscandoCliente(true)
    try {
      let cliente = await buscarClientePorCpf(cpfLimpo)
      if (!cliente) {
        if (!nomeCliente.trim()) {
          setErroCliente('Cliente não cadastrado. Informe o nome para cadastrá-lo.')
          return
        }
        cliente = await criarOuSincronizarCliente(cpfLimpo, nomeCliente.trim())
      }
      setClienteId(cliente.id)
      setNomeCliente(cliente.nome)
      showToast(`Cliente ${cliente.nome} identificado.`)
    } catch (err) {
      setErroCliente(
        isAxiosError(err) && err.response?.status === 403
          ? 'Seu perfil não pode cadastrar clientes. Peça a quem tem permissão para cadastrar este cliente e tente novamente.'
          : getErrorMessage(err, 'Não foi possível identificar o cliente.')
      )
    } finally {
      setBuscandoCliente(false)
    }
  }

  const atualizarItem = (key: string, campo: keyof Omit<ItemForm, 'key'>, valor: string) =>
    setItens((prev) => prev.map((it) => (it.key === key ? { ...it, [campo]: valor } : it)))

  function validar(): boolean {
    const e: Record<string, string> = {}
    if (!clienteResolvido) e.cliente = 'Identifique o cliente antes de registrar a venda.'
    if (!ehUuid(vendaId)) e.vendaId = 'O ID da venda deve ser um UUID válido.'
    if (!lojaId) e.loja = 'Selecione uma loja.'
    if (!canalId) e.canal = 'Selecione um canal.'
    itens.forEach((it, idx) => {
      const qtd = Number(it.quantidade)
      const valor = parseDecimalBR(it.valorUnitario)
      if (!Number.isInteger(qtd) || qtd < 1) e[`qtd_${idx}`] = 'Quantidade inválida.'
      if (valor === null || valor <= 0) e[`valor_${idx}`] = 'Informe um valor maior que zero.'
      if (!ehUuid(it.produtoId)) e[`produto_${idx}`] = 'UUID inválido.'
      if (it.categoriaId.trim() && !ehUuid(it.categoriaId)) e[`categoria_${idx}`] = 'UUID inválido.'
    })
    setErros(e)
    return Object.keys(e).length === 0
  }

  const registrar = useMutation({
    mutationFn: () => {
      const itensApi: ItemTransacaoRequest[] = itens.map((it) => ({
        produtoId: it.produtoId.trim(),
        categoriaId: it.categoriaId.trim() || null,
        descricao: it.descricao.trim() || null,
        quantidade: Number(it.quantidade),
        valorUnitario: Math.round((parseDecimalBR(it.valorUnitario) ?? 0) * 100) / 100,
      }))
      return registrarTransacao({
        clienteId,
        vendaId: vendaId.trim(),
        lojaId,
        canalId,
        codigoVoucher: codigoVoucher.trim() || null,
        valorTotal: totalEmCentavos(itens) / 100,
        itens: itensApi,
      })
    },
    onSuccess: setResultado,
    onError: (err) => showToast(getErrorMessage(err, 'Erro ao registrar a venda.'), 'error'),
  })

  function novaVenda() {
    setCpf('')
    setNomeCliente('')
    setClienteId('')
    setErroCliente('')
    setVendaId(crypto.randomUUID())
    setLojaId('')
    setCanalId('')
    setCodigoVoucher('')
    setItens([novoItem()])
    setErros({})
    setResultado(null)
    registrar.reset()
  }

  if (resultado) {
    const voucher = resultado.voucher
    return (
      <div className="space-y-6">
        <PageHeader title="Nova venda" description="Resultado do registro da transação." />

        <Card flush>
          <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
            <CheckCircle2 size={22} className="text-emerald-500" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-800">Venda registrada com sucesso</p>
              <p className="mt-0.5 break-all text-xs text-slate-400">ID: {resultado.id}</p>
            </div>
          </div>

          <InfoGrid
            items={[
              { label: 'Valor total', value: formatCurrency(resultado.valorTotal) },
              { label: 'Desconto', value: formatCurrency(resultado.desconto) },
              { label: 'Valor final', value: formatCurrency(resultado.valorFinal) },
              { label: 'Status', value: resultado.status },
            ]}
          />

          {voucher && (
            <div className="flex items-start gap-3 border-t border-slate-100 px-6 py-4">
              {voucher.aceito ? (
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" aria-hidden="true" />
              ) : (
                <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" aria-hidden="true" />
              )}
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Voucher <span className="font-mono text-slate-900">{voucher.codigo}</span>{' '}
                  {voucher.aceito ? (
                    <span className="text-emerald-600">aplicado com sucesso</span>
                  ) : (
                    <span className="text-red-600">rejeitado — a compra foi registrada sem desconto</span>
                  )}
                </p>
                {!voucher.aceito && (
                  <ul className="mt-1 space-y-0.5">
                    {voucher.motivos.length > 0 ? (
                      voucher.motivos.map((m) => (
                        <li key={m.codigo} className="text-xs text-slate-500">
                          {m.mensagem}
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-slate-500">{resultado.motivoRejeicaoVoucher}</li>
                    )}
                  </ul>
                )}
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 px-6 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Itens</p>
            <ul className="divide-y divide-slate-50">
              {resultado.itens.map((it, idx) => (
                <li key={`${it.produtoId}-${idx}`} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm text-slate-700">{it.descricao || `Produto ${idx + 1}`}</p>
                    <p className="text-xs text-slate-400">
                      {it.quantidade}× {formatCurrency(it.valorUnitario)}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-slate-800">{formatCurrency(it.valorTotal)}</p>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <button type="button" onClick={novaVenda} className={btnSecondary}>
          <RefreshCw size={14} aria-hidden="true" />
          Registrar nova venda
        </button>
      </div>
    )
  }

  const total = totalEmCentavos(itens) / 100

  return (
    <div className="space-y-6">
      <PageHeader title="Nova venda" description="Registre uma transação de compra." />

      <Card title="1. Identificação do cliente">
        {clienteResolvido ? (
          <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-500" aria-hidden="true" />
              <span className="text-sm font-medium text-emerald-800">
                {nomeCliente} — CPF {mascararCpf(cpf)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setClienteId('')}
              className="text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              Alterar
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="cpf">CPF</FieldLabel>
              <input
                id="cpf"
                inputMode="numeric"
                autoComplete="off"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(formatCpf(e.target.value))}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel htmlFor="nome-cliente">Nome do cliente (apenas para novo cadastro)</FieldLabel>
              <input
                id="nome-cliente"
                placeholder="Nome completo"
                maxLength={200}
                value={nomeCliente}
                onChange={(e) => setNomeCliente(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <FieldError message={erroCliente} />
              <button
                type="button"
                onClick={identificarCliente}
                disabled={buscandoCliente}
                className={`${btnPrimary} mt-1`}
              >
                {buscandoCliente ? 'Identificando…' : 'Identificar cliente'}
              </button>
            </div>
          </div>
        )}
        <FieldError message={erros.cliente} />
      </Card>

      <Card title="2. Dados da venda">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="venda-id">ID da venda (externo)</FieldLabel>
            <div className="flex gap-2">
              <input
                id="venda-id"
                value={vendaId}
                onChange={(e) => setVendaId(e.target.value)}
                className={`${inputClass} font-mono text-xs`}
              />
              <button
                type="button"
                aria-label="Gerar novo ID"
                title="Gerar novo ID"
                onClick={() => setVendaId(crypto.randomUUID())}
                className="shrink-0 rounded-lg border border-slate-200 px-3 text-slate-400 hover:text-slate-600"
              >
                <RefreshCw size={14} />
              </button>
            </div>
            <FieldError message={erros.vendaId} />
          </div>

          <div>
            <FieldLabel htmlFor="codigo-voucher">Código do voucher (opcional)</FieldLabel>
            <input
              id="codigo-voucher"
              placeholder="Ex.: DEMO-DESC10"
              maxLength={50}
              value={codigoVoucher}
              onChange={(e) => setCodigoVoucher(e.target.value.toUpperCase())}
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <FieldLabel htmlFor="loja">Loja</FieldLabel>
            <select
              id="loja"
              value={lojaId}
              onChange={(e) => setLojaId(e.target.value)}
              disabled={lojasQuery.isLoading || lojasQuery.isError}
              className={selectClass}
            >
              <option value="">{lojasQuery.isLoading ? 'Carregando lojas…' : 'Selecione uma loja'}</option>
              {lojas.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nome}
                </option>
              ))}
            </select>
            <FieldError message={erros.loja} />
            {lojasQuery.isError && (
              <ErroConsulta
                message={getErrorMessage(lojasQuery.error, 'Não foi possível carregar as lojas.')}
                onRetry={() => void lojasQuery.refetch()}
                retrying={lojasQuery.isFetching}
              />
            )}
          </div>

          <div>
            <FieldLabel htmlFor="canal">Canal de venda</FieldLabel>
            <select
              id="canal"
              value={canalId}
              onChange={(e) => setCanalId(e.target.value)}
              disabled={canaisQuery.isLoading || canaisQuery.isError}
              className={selectClass}
            >
              <option value="">{canaisQuery.isLoading ? 'Carregando canais…' : 'Selecione um canal'}</option>
              {canais.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
            <FieldError message={erros.canal} />
            {canaisQuery.isError && (
              <ErroConsulta
                message={getErrorMessage(canaisQuery.error, 'Não foi possível carregar os canais.')}
                onRetry={() => void canaisQuery.refetch()}
                retrying={canaisQuery.isFetching}
              />
            )}
          </div>
        </div>
      </Card>

      <Card
        title="3. Itens da compra"
        flush
        action={
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMostrarIds((v) => !v)} className={btnSmallEdit}>
              {mostrarIds ? 'Ocultar IDs' : 'Informar IDs de produto/categoria'}
            </button>
            <button
              type="button"
              onClick={() => setItens((prev) => [...prev, novoItem()])}
              className={btnSmallEdit}
            >
              <Plus size={13} aria-hidden="true" />
              Adicionar item
            </button>
          </div>
        }
      >
        <div className="divide-y divide-slate-50 px-6">
          {itens.map((it, idx) => (
            <div key={it.key} className="grid gap-3 py-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <FieldLabel htmlFor={`desc-${it.key}`}>Descrição</FieldLabel>
                <input
                  id={`desc-${it.key}`}
                  placeholder="Descrição do produto"
                  maxLength={500}
                  value={it.descricao}
                  onChange={(e) => atualizarItem(it.key, 'descricao', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor={`qtd-${it.key}`}>Qtd.</FieldLabel>
                <input
                  id={`qtd-${it.key}`}
                  type="number"
                  min="1"
                  step="1"
                  value={it.quantidade}
                  onChange={(e) => atualizarItem(it.key, 'quantidade', e.target.value)}
                  className={inputClass}
                />
                <FieldError message={erros[`qtd_${idx}`]} />
              </div>
              <div className="sm:col-span-3">
                <FieldLabel htmlFor={`val-${it.key}`}>Valor unit. (R$)</FieldLabel>
                <input
                  id={`val-${it.key}`}
                  inputMode="decimal"
                  placeholder="0,00"
                  value={it.valorUnitario}
                  onChange={(e) => atualizarItem(it.key, 'valorUnitario', e.target.value)}
                  className={inputClass}
                />
                <FieldError message={erros[`valor_${idx}`]} />
              </div>
              <div className="flex items-end sm:col-span-2">
                <button
                  type="button"
                  aria-label={`Remover item ${idx + 1}`}
                  onClick={() => setItens((prev) => prev.filter((x) => x.key !== it.key))}
                  disabled={itens.length === 1}
                  className={`${btnSmallDanger} h-10 w-10 justify-center`}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {mostrarIds && (
                <>
                  <div className="sm:col-span-6">
                    <FieldLabel htmlFor={`prod-${it.key}`}>ID do produto (UUID)</FieldLabel>
                    <input
                      id={`prod-${it.key}`}
                      value={it.produtoId}
                      onChange={(e) => atualizarItem(it.key, 'produtoId', e.target.value)}
                      className={`${inputClass} font-mono text-xs`}
                    />
                    <FieldError message={erros[`produto_${idx}`]} />
                  </div>
                  <div className="sm:col-span-6">
                    <FieldLabel htmlFor={`cat-${it.key}`}>ID da categoria (UUID, opcional)</FieldLabel>
                    <input
                      id={`cat-${it.key}`}
                      value={it.categoriaId}
                      onChange={(e) => atualizarItem(it.key, 'categoriaId', e.target.value)}
                      className={`${inputClass} font-mono text-xs`}
                    />
                    <FieldError message={erros[`categoria_${idx}`]} />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-6 py-3">
          {mostrarIds ? (
            <StatusBadge tom="info">IDs usados pelas regras de item e categoria</StatusBadge>
          ) : (
            <span />
          )}
          <p className="text-sm font-semibold text-slate-700">
            Total estimado: <span className="text-slate-900">{formatCurrency(total)}</span>
          </p>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => validar() && registrar.mutate()}
          disabled={registrar.isPending}
          className={btnPrimary}
        >
          {registrar.isPending ? 'Registrando…' : 'Registrar venda'}
        </button>
        {registrar.isError && (
          <p role="alert" className="text-sm text-red-600">
            {getErrorMessage(registrar.error)}
          </p>
        )}
      </div>
    </div>
  )
}
