import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '../../features/auth/context/AuthContext'
import { userService } from '../../features/auth/services/user.service'
import { useMutation } from '@tanstack/react-query'
import { User, Phone, MapPin, CreditCard, Lock, Mail, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/profile')({
  component: ProfilePage,
})

const profileSchema = z.object({
  name: z
    .string()
    .min(1, 'O nome é obrigatório')
    .max(100, 'O nome deve ter no máximo 100 caracteres'),
  contato: z
    .string()
    .min(1, 'O contato de emergência é obrigatório')
    .max(100, 'O contato deve ter no máximo 100 caracteres'),
  telefone: z
    .string()
    .min(1, 'O telefone é obrigatório')
    .max(20, 'O telefone deve ter no máximo 20 caracteres'),
  cpf: z
    .string()
    .max(14, 'O CPF deve ter no máximo 14 caracteres')
    .optional()
    .or(z.literal('')),
  cidade: z
    .string()
    .min(1, 'A cidade é obrigatória')
    .max(100, 'A cidade deve ter no máximo 100 caracteres'),
  password: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 6, {
      message: 'A nova senha deve ter pelo menos 6 caracteres',
    }),
})

type ProfileInput = z.infer<typeof profileSchema>

function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      contato: user?.contato || '',
      telefone: user?.telefone || '',
      cpf: user?.cpf || '',
      cidade: user?.cidade || '',
      password: '',
    },
  })

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: async (data: ProfileInput) => {
      if (!user) throw new Error('Usuário não autenticado')
      const payload: any = {
        name: data.name,
        contato: data.contato,
        telefone: data.telefone,
        cpf: data.cpf,
        cidade: data.cidade,
      }
      if (data.password && data.password.trim() !== '') {
        payload.password = data.password
      }
      return userService.updateUser(user.id, payload)
    },
    onSuccess: async () => {
      setSuccessMsg('Perfil atualizado com sucesso!')
      setErrorMsg(null)
      await refreshUser()
      reset(undefined, { keepValues: true, keepDefaultValues: false })
    },
    onError: (err: any) => {
      const message = err.response?.data?.error || err.message || 'Falha ao atualizar perfil'
      setErrorMsg(message)
      setSuccessMsg(null)
    },
  })

  const onSubmit = (data: ProfileInput) => {
    updateProfile(data)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-10">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-white">Meu Perfil</h1>
        <p className="text-slate-400 text-sm mt-1">Gerencie suas informações cadastrais e segurança</p>
      </div>

      <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-xl">
        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-950/30 border border-emerald-900/50 rounded-xl flex items-start gap-3 text-emerald-400 text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-emerald-200">Sucesso:</span> {successMsg}
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-950/30 border border-red-900/50 rounded-xl flex items-start gap-3 text-red-400 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-red-200">Erro:</span> {errorMsg}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Endereço de E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-650" />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/30 border border-slate-850 rounded-xl text-slate-500 cursor-not-allowed focus:outline-none"
                />
              </div>
              <span className="text-[10px] text-slate-500 italic block mt-1">O e-mail de cadastro não pode ser alterado.</span>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">Nome Completo</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  placeholder="Seu nome completo"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:outline-none focus:border-red-650 text-slate-200 placeholder-slate-650 transition"
                  {...register('name')}
                />
              </div>
              {errors.name && <span className="text-xs text-red-400 block mt-1">{errors.name.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">CPF</label>
              <div className="relative">
                <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  placeholder="111.222.333-44"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:outline-none focus:border-red-650 text-slate-200 placeholder-slate-650 transition"
                  {...register('cpf')}
                />
              </div>
              {errors.cpf && <span className="text-xs text-red-400 block mt-1">{errors.cpf.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">Telefone</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  placeholder="(83) 99999-8888"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:outline-none focus:border-red-650 text-slate-200 placeholder-slate-655 transition"
                  {...register('telefone')}
                />
              </div>
              {errors.telefone && <span className="text-xs text-red-400 block mt-1">{errors.telefone.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">Cidade</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  placeholder="Cidade - UF"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:outline-none focus:border-red-655 text-slate-200 placeholder-slate-650 transition"
                  {...register('cidade')}
                />
              </div>
              {errors.cidade && <span className="text-xs text-red-400 block mt-1">{errors.cidade.message}</span>}
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">Contato de Emergência</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  placeholder="Nome do contato e telefone"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:outline-none focus:border-red-655 text-slate-200 placeholder-slate-650 transition"
                  {...register('contato')}
                />
              </div>
              {errors.contato && <span className="text-xs text-red-400 block mt-1">{errors.contato.message}</span>}
            </div>

            <div className="space-y-1 md:col-span-2 pt-4 border-t border-slate-850">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">Alterar Senha</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="Digite uma nova senha para alterá-la (mínimo 6 caracteres)"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:outline-none focus:border-red-650 text-slate-200 placeholder-slate-650 transition"
                  {...register('password')}
                />
              </div>
              {errors.password && <span className="text-xs text-red-400 block mt-1">{errors.password.message}</span>}
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-red-900/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Salvando Alterações...</span>
              </>
            ) : (
              <span>Salvar Perfil</span>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
