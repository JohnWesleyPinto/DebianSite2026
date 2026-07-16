import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '../../features/auth/context/AuthContext'
import { userService } from '../../features/auth/services/user.service'
import { useMutation } from '@tanstack/react-query'
import { User, Phone, MapPin, CreditCard, Lock, Mail, Loader2, CheckCircle2, AlertCircle, Cake, GraduationCap, Building2 } from 'lucide-react'
import { educationLevelValues, educationOptions } from '../../features/auth/education'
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

const fieldClass = 'w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground transition'
const labelClass = 'text-xs font-semibold text-muted-foreground uppercase tracking-wider block'
const iconClass = 'absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70'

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
    .max(100, 'O contato deve ter no máximo 100 caracteres')
    .optional()
    .or(z.literal('')),
  telefone: z
    .string()
    .min(1, 'O telefone é obrigatório')
    .max(20, 'O telefone deve ter no máximo 20 caracteres'),
  cpf: z
    .string()
    .max(14, 'O CPF deve ter no máximo 14 caracteres')
    .refine((value) => !value || isValidCpf(value), 'CPF inválido')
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
  idade: z.preprocess(
    (val) => val === '' ? undefined : val,
    z.coerce.number().int('A idade deve ser um número inteiro').min(0, 'A idade não pode ser negativa').max(120, 'A idade deve ter no máximo 120 anos').optional(),
  ),
  escolaridade: z.enum(educationLevelValues).optional().or(z.literal('')),
  college: z.string().max(100, 'A instituição de ensino deve ter no máximo 100 caracteres').optional().or(z.literal('')),
  company: z.string().max(100, 'A empresa deve ter no máximo 100 caracteres').optional().or(z.literal('')),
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
      telefone: formatPhoneNumber(user?.telefone || ''),
      cpf: formatCpf(user?.cpf || ''),
      cidade: user?.cidade || '',
      password: '',
      idade: user?.idade,
      escolaridade: user?.escolaridade || '',
      college: user?.college || '',
      company: user?.company || '',
    },
  })

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: async (data: ProfileInput) => {
      if (!user) throw new Error('Usuário não autenticado')
      const payload: any = {
        name: data.name,
        contato: data.contato,
        telefone: onlyDigits(data.telefone),
        cpf: onlyDigits(data.cpf || ''),
        cidade: data.cidade,
        idade: data.idade,
        escolaridade: data.escolaridade || undefined,
        college: data.college,
        company: data.company,
      }
      if (data.password && data.password.trim() !== '') {
        payload.passwordHash = data.password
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
        <h1 className="text-3xl font-black tracking-tight text-foreground">Meu Perfil</h1>
        <p className="text-muted-foreground text-sm mt-1">Gerencie suas informações cadastrais e segurança</p>
      </div>

      <div className="bg-card border border-border rounded-3xl p-8 shadow-xl">
        {successMsg && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3 text-primary text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-foreground">Sucesso:</span> {successMsg}
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/25 rounded-xl flex items-start gap-3 text-destructive text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-foreground">Erro:</span> {errorMsg}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1 md:col-span-2">
              <label className={labelClass}>Endereço de E-mail</label>
              <div className="relative">
                <Mail className={iconClass} />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 bg-secondary border border-border rounded-xl text-foreground/70 cursor-not-allowed focus:outline-none"
                />
              </div>
              <span className="text-[10px] text-muted-foreground italic block mt-1">O e-mail de cadastro não pode ser alterado.</span>
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Nome Completo</label>
              <div className="relative">
                <User className={iconClass} />
                <input
                  placeholder="Seu nome completo"
                  className={fieldClass}
                  {...register('name')}
                />
              </div>
              {errors.name && <span className="text-xs text-destructive block mt-1">{errors.name.message}</span>}
            </div>

            <div className="space-y-1">
              <label className={labelClass}>CPF</label>
              <div className="relative">
                <CreditCard className={iconClass} />
                <input
                  placeholder="111.222.333-44"
                  maxLength={14}
                  className={fieldClass}
                  {...register('cpf', {
                    onChange: (e) => {
                      e.target.value = formatCpf(e.target.value)
                    },
                  })}
                />
              </div>
              {errors.cpf && <span className="text-xs text-destructive block mt-1">{errors.cpf.message}</span>}
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Telefone</label>
              <div className="relative">
                <Phone className={iconClass} />
                <input
                  placeholder="(83) 99999-8888"
                  maxLength={15}
                  className={fieldClass}
                  {...register('telefone', {
                    onChange: (e) => {
                      e.target.value = formatPhoneNumber(e.target.value)
                    },
                  })}
                />
              </div>
              {errors.telefone && <span className="text-xs text-destructive block mt-1">{errors.telefone.message}</span>}
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Cidade</label>
              <div className="relative">
                <MapPin className={iconClass} />
                <input
                  placeholder="Cidade - UF"
                  className={fieldClass}
                  {...register('cidade')}
                />
              </div>
              {errors.cidade && <span className="text-xs text-destructive block mt-1">{errors.cidade.message}</span>}
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Idade</label>
              <div className="relative">
                <Cake className={iconClass} />
                <input
                  type="number"
                  min={0}
                  max={120}
                  placeholder="Idade"
                  className={fieldClass}
                  {...register('idade')}
                />
              </div>
              {errors.idade && <span className="text-xs text-destructive block mt-1">{errors.idade.message}</span>}
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Escolaridade</label>
              <div className="relative">
                <GraduationCap className={iconClass} />
                <select
                  className={fieldClass}
                  {...register('escolaridade')}
                >
                  <option value="">Selecione a escolaridade</option>
                  {educationOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              {errors.escolaridade && <span className="text-xs text-destructive block mt-1">{errors.escolaridade.message}</span>}
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Local de Formação</label>
              <div className="relative">
                <Building2 className={iconClass} />
                <input
                  placeholder="Ex.: UFPB"
                  className={fieldClass}
                  {...register('college')}
                />
              </div>
              {errors.college && <span className="text-xs text-destructive block mt-1">{errors.college.message}</span>}
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Empresa</label>
              <div className="relative">
                <Building2 className={iconClass} />
                <input
                  placeholder="Ex.: Debian Paraíba"
                  className={fieldClass}
                  {...register('company')}
                />
              </div>
              {errors.company && <span className="text-xs text-destructive block mt-1">{errors.company.message}</span>}
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Contato de Emergência <span className="normal-case font-normal text-muted-foreground/70">(opcional)</span></label>
              <div className="relative">
                <Phone className={iconClass} />
                <input
                  placeholder="Nome do contato e telefone"
                  className={fieldClass}
                  {...register('contato')}
                />
              </div>
              {errors.contato && <span className="text-xs text-destructive block mt-1">{errors.contato.message}</span>}
            </div>

            <div className="space-y-1 md:col-span-2 pt-4 border-t border-border">
              <label className={labelClass}>Alterar Senha</label>
              <div className="relative">
                <Lock className={iconClass} />
                <input
                  type="password"
                  placeholder="Digite uma nova senha para alterá-la (mínimo 6 caracteres)"
                  className={fieldClass}
                  {...register('password')}
                />
              </div>
              {errors.password && <span className="text-xs text-destructive block mt-1">{errors.password.message}</span>}
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 text-primary-foreground font-semibold rounded-xl transition-all shadow-lg hover:shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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
