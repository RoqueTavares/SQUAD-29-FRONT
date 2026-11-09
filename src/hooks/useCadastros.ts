import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { atualizarLoja, criarLoja, listarLojas, removerLoja } from '@/features/lojas/services/lojas.service'
import type { AtualizarLojaDto, CriarLojaDto, Loja } from '@/features/lojas/types'
import {
  atualizarGrupoLojas,
  criarGrupoLojas,
  listarGruposLojas,
  removerGrupoLojas,
} from '@/features/grupos-lojas/services/gruposLojas.service'
import type { AtualizarGrupoLojasDto, CriarGrupoLojasDto, GrupoLojas } from '@/features/grupos-lojas/types'
import { atualizarCanal, criarCanal, listarCanais, removerCanal } from '@/features/canais/services/canais.service'
import type { AtualizarCanalDto, Canal, CriarCanalDto } from '@/features/canais/types'
import {
  atualizarTipoBeneficio,
  criarTipoBeneficio,
  listarTiposBeneficio,
  removerTipoBeneficio,
} from '@/features/tipos-beneficio/services/tiposBeneficio.service'
import type {
  AtualizarTipoBeneficioDto,
  CriarTipoBeneficioDto,
  TipoBeneficio,
} from '@/features/tipos-beneficio/types'

// Hooks de CRUD (TanStack Query) de Lojas, Canais e Tipos de Benefício — unificados num só
// arquivo porque as três telas usam exatamente o mesmo padrão (listar/criar/atualizar/remover
// + invalidação de cache), só trocando o service e o tipo por trás.
interface CrudService<T, CriarDto, AtualizarDto> {
  listar: () => Promise<T[]>
  criar: (dados: CriarDto) => Promise<T>
  atualizar: (id: string, dados: AtualizarDto) => Promise<T>
  remover: (id: string) => Promise<void>
}

function createCrudHooks<T, CriarDto, AtualizarDto>(
  queryKey: string,
  service: CrudService<T, CriarDto, AtualizarDto>
) {
  const key = [queryKey]

  function useListar(enabled = true) {
    return useQuery({ queryKey: key, queryFn: service.listar, enabled })
  }

  function useCriar() {
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn: (dados: CriarDto) => service.criar(dados),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
    })
  }

  function useAtualizar() {
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn: ({ id, dados }: { id: string; dados: AtualizarDto }) => service.atualizar(id, dados),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
    })
  }

  function useRemover() {
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn: (id: string) => service.remover(id),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
    })
  }

  return { useListar, useCriar, useAtualizar, useRemover }
}

const lojasHooks = createCrudHooks<Loja, CriarLojaDto, AtualizarLojaDto>('lojas', {
  listar: listarLojas,
  criar: criarLoja,
  atualizar: atualizarLoja,
  remover: removerLoja,
})
export const useLojas = lojasHooks.useListar
export const useCriarLoja = lojasHooks.useCriar
export const useAtualizarLoja = lojasHooks.useAtualizar
export const useRemoverLoja = lojasHooks.useRemover

const canaisHooks = createCrudHooks<Canal, CriarCanalDto, AtualizarCanalDto>('canais', {
  listar: listarCanais,
  criar: criarCanal,
  atualizar: atualizarCanal,
  remover: removerCanal,
})
export const useCanais = canaisHooks.useListar
export const useCriarCanal = canaisHooks.useCriar
export const useAtualizarCanal = canaisHooks.useAtualizar
export const useRemoverCanal = canaisHooks.useRemover

const tiposBeneficioHooks = createCrudHooks<
  TipoBeneficio,
  CriarTipoBeneficioDto,
  AtualizarTipoBeneficioDto
>('tipos-beneficio', {
  listar: listarTiposBeneficio,
  criar: criarTipoBeneficio,
  atualizar: atualizarTipoBeneficio,
  remover: removerTipoBeneficio,
})
export const useTiposBeneficio = tiposBeneficioHooks.useListar
export const useCriarTipoBeneficio = tiposBeneficioHooks.useCriar
export const useAtualizarTipoBeneficio = tiposBeneficioHooks.useAtualizar
export const useRemoverTipoBeneficio = tiposBeneficioHooks.useRemover

const gruposLojasHooks = createCrudHooks<GrupoLojas, CriarGrupoLojasDto, AtualizarGrupoLojasDto>('grupos-lojas', {
  listar: listarGruposLojas,
  criar: criarGrupoLojas,
  atualizar: atualizarGrupoLojas,
  remover: removerGrupoLojas,
})
export const useGruposLojas = gruposLojasHooks.useListar
export const useCriarGrupoLojas = gruposLojasHooks.useCriar
export const useAtualizarGrupoLojas = gruposLojasHooks.useAtualizar
export const useRemoverGrupoLojas = gruposLojasHooks.useRemover
