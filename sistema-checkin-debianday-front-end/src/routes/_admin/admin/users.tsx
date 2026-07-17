import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userService } from '../../../features/auth/services/user.service'
import { useAuth } from '../../../features/auth/context/AuthContext'
import { educationLabel } from '../../../features/auth/education'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { isValidCpf } from '@/lib/cpf'

const onlyDigits = (value: string) => value.replace(/\D/g, '')

const formatPhoneNumber = (value: string): string => {
  const digits = onlyDigits(value).slice(0, 11)
  if (digits.length <= 2) return digits ? `(${digits}` : ''
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

const formatCpf = (value: string): string => {
  const digits = onlyDigits(value).slice(0, 11)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
}

const adminRegisterSchema = z.object({
  name: z.string().min(1, 'O nome é obrigatório').max(100, 'O nome deve ter no máximo 100 caracteres'),
  email: z.string().min(1, 'O e-mail é obrigatório').email('E-mail inválido').max(100, 'O e-mail deve ter no máximo 100 caracteres'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
  role: z.enum(['PARTICIPANT', 'PALESTRANTE', 'CREDENCIADOR', 'SUPPORT', 'ORGANIZER', 'ADMIN']),
  contato: z.string().max(100, 'O contato deve ter no máximo 100 caracteres').optional().or(z.literal('')),
  telefone: z.string().max(15, 'O telefone deve ter no máximo 15 caracteres').optional().or(z.literal('')),
  cpf: z
    .string()
    .max(14, 'O CPF deve ter no máximo 14 caracteres')
    .refine((value) => !value || isValidCpf(value), 'CPF inválido')
    .optional()
    .or(z.literal('')),
  cidade: z.string().max(100, 'A cidade deve ter no máximo 100 caracteres').optional().or(z.literal('')),
})
import { useLanguage } from '@/contexts/LanguageContext'
import {
  Search,
  Plus,
  Trash2,
  ShieldCheck,
  UserPlus,
  Mail,
  User,
  CreditCard,
  Phone,
  MapPin,
  Lock,
  X,
  Loader2,
  AlertTriangle,
} from 'lucide-react'

export const Route = createFileRoute('/_admin/admin/users')({
  component: AdminUsersPage,
})

function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const { language } = useLanguage()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('ALL')
  const [modalOpen, setModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Fetch all users
  const { data: users, isLoading } = useQuery({
    queryKey: ['users', searchQuery],
    queryFn: () => userService.getAllUsers(searchQuery),
  })

  // Create User Mutation
  const { mutate: createUser, isPending: creating } = useMutation({
    mutationFn: userService.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setSuccessMsg('Usuário criado com sucesso!')
      setErrorMsg(null)
      setModalOpen(false)
      reset()
    },
    onError: (err: any) => {
      const message = err.response?.data?.error || err.message || 'Falha ao criar usuário'
      setErrorMsg(message)
      setSuccessMsg(null)
    }
  })

  // Delete User Mutation
  const { mutate: deleteUser } = useMutation({
    mutationFn: userService.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setSuccessMsg('Usuário excluído com sucesso!')
      setErrorMsg(null)
    },
    onError: (err: any) => {
      const message = err.response?.data?.error || err.message || 'Falha ao excluir usuário'
      setErrorMsg(message)
      setSuccessMsg(null)
    }
  })

  // Form handling
  const {
    register,
    handleSubmit,
    reset,
    formState,
  } = useForm<any>({
    resolver: zodResolver(adminRegisterSchema),
    defaultValues: {
      role: 'SUPPORT',
    }
  })
  const errors = formState.errors as any

  const onSubmit = (data: any) => {
    setErrorMsg(null)
    setSuccessMsg(null)
    createUser({
      ...data,
      telefone: data.telefone ? onlyDigits(data.telefone) : undefined,
      cpf: data.cpf ? onlyDigits(data.cpf) : undefined,
    })
  }

  const handleDelete = (userId: number, name: string) => {
    if (userId === currentUser?.id) {
      alert('Você não pode excluir a si mesmo!')
      return
    }
    if (confirm(`Deseja realmente excluir o usuário "${name}" do sistema?`)) {
      setSuccessMsg(null)
      setErrorMsg(null)
      deleteUser(userId)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-red-500" />
          <p className="text-slate-400">Carregando diretório de usuários...</p>
        </div>
      </div>
    )
  }

  // Filter users based on query and role filter
  const filteredUsers = users?.filter(u => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.cpf && u.cpf.includes(searchQuery))

    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter

    return matchesSearch && matchesRole
  }) || []

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      case 'ORGANIZER':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
      case 'PALESTRANTE':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
      case 'SUPPORT':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'CREDENCIADOR':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">{language === 'en-US' ? 'Manage Users' : 'Gerenciar Usuários'}</h1>
          <p className="text-slate-400 text-sm mt-1">{language === 'en-US' ? 'Create administrative accounts and modify system permissions' : 'Crie contas administrativas e modifique permissões do sistema'}</p>
        </div>

        <button
          onClick={() => {
            setErrorMsg(null)
            setSuccessMsg(null)
            setModalOpen(true)
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-red-650 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition shadow-lg hover:shadow-red-900/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'en-US' ? 'New User' : 'Novo Usuário'}</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-950/30 border border-emerald-900/50 rounded-xl text-emerald-450 text-sm">
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-xl text-red-400 text-sm flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />
          <div>
            <span className="font-semibold">Erro:</span> {errorMsg}
          </div>
        </div>
      )}

      {/* Filters controls */}
      <div className="flex flex-col md:flex-row gap-4 bg-slate-900/30 border border-slate-850 p-4 rounded-2xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'en-US' ? 'Search by name, email or CPF...' : 'Pesquisar por nome, email ou CPF...'}
            className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-red-655 transition"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-300 focus:outline-none focus:border-red-655 cursor-pointer"
        >
          <option value="ALL">{language === 'en-US' ? 'All roles' : 'Todos os papéis'}</option>
          <option value="PARTICIPANT">{language === 'en-US' ? 'Participants' : 'Participantes'}</option>
          <option value="PALESTRANTE">{language === 'en-US' ? 'Speakers' : 'Palestrantes'}</option>
          <option value="ORGANIZER">{language === 'en-US' ? 'Organizers' : 'Organizadores'}</option>
          <option value="SUPPORT">{language === 'en-US' ? 'Support' : 'Suporte'}</option>
          <option value="CREDENCIADOR">{language === 'en-US' ? 'Credential Staff' : 'Credenciadores'}</option>
          <option value="ADMIN">{language === 'en-US' ? 'Administrators' : 'Administradores'}</option>
        </select>
      </div>

      {/* Users grid */}
      {filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((u) => (
            <div
              key={u.id}
              className="bg-slate-900/40 backdrop-blur-xl border border-slate-850 rounded-2xl p-6 space-y-4 hover:border-slate-800 transition flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-bold text-white text-base truncate">{u.name}</h3>
                    <p className="text-slate-500 text-xs truncate mt-0.5">{u.email}</p>
                  </div>
                  <span className={`inline-block text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border shrink-0 ${getRoleBadgeColor(u.role)}`}>
                    {u.role}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-450 pt-2 border-t border-slate-850">
                  {u.cpf && <p><span className="font-bold text-slate-400">CPF:</span> {u.cpf}</p>}
                  {u.telefone && <p><span className="font-bold text-slate-400">Fone:</span> {u.telefone}</p>}
                  {u.cidade && <p><span className="font-bold text-slate-400">Cidade:</span> {u.cidade}</p>}
                  {u.college && <p><span className="font-bold text-slate-400">Instituição:</span> {u.college}</p>}
                  {u.idade && <p><span className="font-bold text-slate-400">Idade:</span> {u.idade} anos</p>}
                  {u.escolaridade && <p><span className="font-bold text-slate-400">Escolaridade:</span> {educationLabel(u.escolaridade)}</p>}
                  <p className="flex flex-wrap items-center gap-1.5 pt-1.5">
                    <span className="font-bold text-slate-400">LGPD:</span>
                    {u.lgpdAccepted ? (
                      <span className="text-[9px] font-extrabold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                        AUTORIZADO
                      </span>
                    ) : (
                      <span className="text-[9px] font-extrabold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20" title="Não compartilhar/exportar externamente">
                        NÃO COMPARTILHAR
                      </span>
                    )}
                    {u.sigaa && (
                      <span className="text-[9px] font-extrabold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">
                        SIGAA
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-850 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-mono">ID: #{u.id}</span>

                {u.id !== currentUser?.id && (
                  <button
                    onClick={() => handleDelete(u.id, u.name)}
                    className="p-1.5 rounded-lg border border-slate-850 hover:border-red-900/40 hover:bg-red-950/20 text-slate-500 hover:text-red-400 transition cursor-pointer"
                    title="Excluir Usuário"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center text-slate-500 bg-slate-900/10 border border-slate-850 rounded-2xl italic">
          Nenhum usuário encontrado.
        </div>
      )}

      {/* Creation Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay backdrop */}
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setModalOpen(false)} />

          {/* Modal Container */}
          <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto z-10">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-red-500" />
                <span>Adicionar Usuário</span>
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Nome */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Nome Completo</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      placeholder="Nome completo"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-red-650 text-slate-200"
                      {...register('name')}
                    />
                  </div>
                  {errors.name && <span className="text-xs text-red-400 block mt-1">{errors.name.message}</span>}
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">E-mail</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      placeholder="exemplo@debianday.com"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-red-650 text-slate-200"
                      {...register('email')}
                    />
                  </div>
                  {errors.email && <span className="text-xs text-red-400 block mt-1">{errors.email.message}</span>}
                </div>

                {/* Senha */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Senha</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      placeholder="Mínimo 6 caracteres"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-red-655 text-slate-200"
                      {...register('password')}
                    />
                  </div>
                  {errors.password && <span className="text-xs text-red-400 block mt-1">{errors.password.message}</span>}
                </div>

                {/* CPF */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-widest block">CPF</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      placeholder="Apenas números"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-red-655 text-slate-200"
                      {...register('cpf', {
                        onChange: (e) => {
                          e.target.value = formatCpf(e.target.value)
                        },
                      })}
                    />
                  </div>
                  {errors.cpf && <span className="text-xs text-red-400 block mt-1">{errors.cpf.message}</span>}
                </div>

                {/* Telefone */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-widest block">Telefone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      placeholder="Telefone contato"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-red-655 text-slate-200"
                      {...register('telefone', {
                        onChange: (e) => {
                          e.target.value = formatPhoneNumber(e.target.value)
                        },
                      })}
                    />
                  </div>
                  {errors.telefone && <span className="text-xs text-red-400 block mt-1">{errors.telefone.message}</span>}
                </div>

                {/* Cidade */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-widest block">Cidade</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      placeholder="Cidade - UF"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-red-655 text-slate-200"
                      {...register('cidade')}
                    />
                  </div>
                  {errors.cidade && <span className="text-xs text-red-400 block mt-1">{errors.cidade.message}</span>}
                </div>

                {/* Role */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Papel / Nível de Acesso</label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <select
                      className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-red-650 text-slate-200 appearance-none cursor-pointer"
                      {...register('role')}
                    >
                      <option value="PARTICIPANT">Participante (Geral)</option>
                      <option value="PALESTRANTE">Palestrante</option>
                      <option value="CREDENCIADOR">Credenciador (Staff portaria)</option>
                      <option value="SUPPORT">Suporte (Staff geral)</option>
                      <option value="ORGANIZER">Organizador (Staff pleno)</option>
                      <option value="ADMIN">Administrador (Total)</option>
                    </select>
                  </div>
                </div>

                {/* Contato Emergência */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-widest block">Contato de Emergência</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      placeholder="Nome e telefone"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-850 rounded-xl text-sm focus:outline-none focus:border-red-655 text-slate-200"
                      {...register('contato')}
                    />
                  </div>
                  {errors.contato && <span className="text-xs text-red-400 block mt-1">{errors.contato.message}</span>}
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-950 hover:bg-slate-850 text-slate-450 hover:text-white border border-slate-850 rounded-xl transition font-semibold text-sm cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-850 text-white rounded-xl transition font-semibold text-sm cursor-pointer flex items-center justify-center gap-1"
                >
                  {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Criar Usuário</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
