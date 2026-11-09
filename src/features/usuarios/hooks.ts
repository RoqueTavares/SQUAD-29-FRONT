import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  atualizarPerfilAcesso,
  atualizarUsuario,
  criarPerfilAcesso,
  criarUsuario,
  excluirPerfilAcesso,
  excluirUsuario,
  listarPerfisAcesso,
  listarPermissoes,
  listarUsuarios,
  redefinirSenha,
} from './services/usuarios.service'
import type { AtualizarUsuarioDto, CriarUsuarioDto, SalvarPerfilAcessoDto } from './types'

const USUARIOS = ['usuarios']
const PERFIS = ['perfis-acesso']

export const useUsuarios = () => useQuery({ queryKey: USUARIOS, queryFn: listarUsuarios })
export const usePerfisAcesso = () => useQuery({ queryKey: PERFIS, queryFn: listarPerfisAcesso })
export const usePermissoesCatalogo = () =>
  useQuery({ queryKey: ['permissoes'], queryFn: listarPermissoes, staleTime: 5 * 60_000 })

function useInvalidarUsuariosEPerfis() {
  const qc = useQueryClient()
  return () => Promise.all([qc.invalidateQueries({ queryKey: USUARIOS }), qc.invalidateQueries({ queryKey: PERFIS })])
}

export function useCriarUsuario() {
  const invalidar = useInvalidarUsuariosEPerfis()
  return useMutation({ mutationFn: (dados: CriarUsuarioDto) => criarUsuario(dados), onSuccess: invalidar })
}

export function useAtualizarUsuario() {
  const invalidar = useInvalidarUsuariosEPerfis()
  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: AtualizarUsuarioDto }) => atualizarUsuario(id, dados),
    onSuccess: invalidar,
  })
}

export function useRedefinirSenha() {
  return useMutation({
    mutationFn: ({ id, novaSenha }: { id: string; novaSenha: string }) => redefinirSenha(id, novaSenha),
  })
}

export function useExcluirUsuario() {
  const invalidar = useInvalidarUsuariosEPerfis()
  return useMutation({ mutationFn: (id: string) => excluirUsuario(id), onSuccess: invalidar })
}

export function useCriarPerfilAcesso() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (dados: SalvarPerfilAcessoDto) => criarPerfilAcesso(dados),
    onSuccess: () => qc.invalidateQueries({ queryKey: PERFIS }),
  })
}

export function useAtualizarPerfilAcesso() {
  const invalidar = useInvalidarUsuariosEPerfis()
  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: SalvarPerfilAcessoDto }) => atualizarPerfilAcesso(id, dados),
    onSuccess: invalidar,
  })
}

export function useExcluirPerfilAcesso() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => excluirPerfilAcesso(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: PERFIS }),
  })
}
