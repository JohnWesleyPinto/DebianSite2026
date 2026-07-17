import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { type RegisterInput } from '../features/auth/schemas/auth.schema'
import { educationLevelValues, educationOptions } from '../features/auth/education'
import { useRegister } from '../features/auth/hooks/useAuthActions'
import { useLanguage } from '@/contexts/LanguageContext'
import { isValidCpf } from '@/lib/cpf'
import { sanitizeInput } from '@/lib/sanitize'
import { User, Mail, Lock, Phone, MapPin, ShieldAlert, CreditCard, Loader2, GraduationCap, Building2 } from 'lucide-react'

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

// Schema para validação do formulário local (com data de nascimento e confirmação de senha)
const registerFormSchema = z.object({
  name: z
    .string()
    .min(1, 'O nome é obrigatório')
    .max(100, 'O nome deve ter no máximo 100 caracteres'),
  email: z
    .string()
    .min(1, 'O e-mail é obrigatório')
    .email('E-mail inválido')
    .max(100, 'O e-mail deve ter no máximo 100 caracteres'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
  passwordConfirmation: z.string().min(6, 'A confirmação de senha é obrigatória'),
  contato: z
    .string()
    .max(100, 'O contato deve ter no máximo 100 caracteres')
    .optional()
    .or(z.literal('')),
  telefone: z
    .string()
    .min(1, 'O telefone é obrigatório')
    .max(15, 'O telefone deve ter no máximo 15 caracteres'),
  cpf: z
    .string()
    .min(11, 'O CPF deve ter pelo menos 11 dígitos')
    .max(14, 'O CPF deve ter no máximo 14 caracteres')
    .refine(isValidCpf, 'CPF inválido'),
  cidade: z
    .string()
    .min(1, 'A cidade é obrigatória')
    .max(100, 'A cidade deve ter no máximo 100 caracteres'),
  escolaridade: z.enum(educationLevelValues).or(z.literal('')).refine((value) => value !== '', {
    message: 'A escolaridade é obrigatória',
  }),
  college: z
    .string()
    .min(1, 'A instituição de ensino é obrigatória')
    .max(100, 'A instituição de ensino deve ter no máximo 100 caracteres'),
  company: z
    .string()
    .max(100, 'A empresa deve ter no máximo 100 caracteres')
    .optional()
    .or(z.literal('')),
  dataNascimento: z
    .string()
    .min(1, 'A data de nascimento é obrigatória')
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Formato de data inválido. Use DD/MM/AAAA'),
  lgpdAccepted: z.boolean(),
  optInNetworking: z.boolean(),
  optInNewsletter: z.boolean(),
}).refine((data) => data.password === data.passwordConfirmation, {
  message: 'As senhas não coincidem',
  path: ['passwordConfirmation'],
})

type RegisterFormInput = z.infer<typeof registerFormSchema>

export const Route = createFileRoute('/register')({
  component: RegisterComponent,
})

function RegisterComponent() {
  const navigate = useNavigate()
  const { mutate: registerUser, isPending } = useRegister()
  const { t, language } = useLanguage()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      passwordConfirmation: '',
      contato: '',
      telefone: '',
      cpf: '',
      cidade: '',
      escolaridade: '',
      college: '',
      company: '',
      dataNascimento: '',
      lgpdAccepted: false,
      optInNetworking: false,
      optInNewsletter: false,
    },
  })

  const onSubmit = (data: RegisterFormInput) => {
    setErrorMsg(null)

    // Calcula a idade do participante com base na data de nascimento (dd/MM/yyyy)
    const calculateAge = (dobString: string): number => {
      const parts = dobString.split('/')
      if (parts.length !== 3) return NaN
      const day = parseInt(parts[0], 10)
      const month = parseInt(parts[1], 10) - 1 // JS months are 0-based
      const year = parseInt(parts[2], 10)

      const dob = new Date(year, month, day)
      // Verifica se a data é válida e corresponde exatamente aos valores fornecidos (evita 31/02)
      if (dob.getFullYear() !== year || dob.getMonth() !== month || dob.getDate() !== day) {
        return NaN
      }

      const today = new Date()
      let age = today.getFullYear() - dob.getFullYear()
      const m = today.getMonth() - dob.getMonth()
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--
      }
      return age
    }

    const calculatedAge = calculateAge(data.dataNascimento)

    if (isNaN(calculatedAge) || calculatedAge < 0) {
      setErrorMsg(language === 'en-US' ? 'Invalid date of birth' : 'Data de nascimento inválida')
      return
    }

    const apiPayload: RegisterInput = {
      name: sanitizeInput(data.name),
      email: sanitizeInput(data.email),
      password: data.password,
      contato: data.contato ? sanitizeInput(data.contato) : '',
      telefone: onlyDigits(data.telefone),
      cpf: onlyDigits(data.cpf),
      cidade: sanitizeInput(data.cidade),
      idade: calculatedAge,
      escolaridade: data.escolaridade as RegisterInput['escolaridade'],
      college: sanitizeInput(data.college),
      company: data.company ? sanitizeInput(data.company) : '',
      sigaa: false,
      lgpdAccepted: data.lgpdAccepted,
      optInNetworking: data.optInNetworking,
      optInNewsletter: data.optInNewsletter,
    }

    registerUser(apiPayload, {
      onSuccess: () => {
        navigate({ to: '/tickets' })
      },
      onError: (err: any) => {
        const message = err.response?.data?.error || err.message || 'Falha ao registrar'
        setErrorMsg(message)
      },
    })
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-20%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-2xl bg-card border border-border p-8 rounded-2xl shadow-xl relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t('register.title')}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('register.subtitle')}</p>
          <p className="text-xs text-primary font-medium mt-3">
            {language === 'en-US' ? '* Required fields' : '* Campos obrigatórios'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3 text-primary text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-medium text-foreground">Error: </span>
              {errorMsg}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">{t('register.nameLabel')} <span className="text-primary">*</span></label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('name')}
                />
              </div>
              {errors.name && <span className="text-xs text-primary block mt-1">{errors.name.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">{t('register.emailLabel')} <span className="text-primary">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  type="email"
                  placeholder="exemplo@debianday.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('email')}
                />
              </div>
              {errors.email && <span className="text-xs text-primary block mt-1">{errors.email.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                {t('register.cpfLabel')} <span className="text-primary">*</span>
              </label>
              <div className="relative">
                <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('cpf', {
                    onChange: (e) => {
                      e.target.value = formatCpf(e.target.value)
                    },
                  })}
                />
              </div>
              {errors.cpf && <span className="text-xs text-primary block mt-1">{errors.cpf.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">{t('register.phoneLabel')} <span className="text-primary">*</span></label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder="(83) 99999-9999"
                  maxLength={15}
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('telefone', {
                    onChange: (e) => {
                      e.target.value = formatPhoneNumber(e.target.value)
                    },
                  })}
                />
              </div>
              {errors.telefone && <span className="text-xs text-primary block mt-1">{errors.telefone.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">{t('register.cityLabel')} <span className="text-primary">*</span></label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder="João Pessoa - PB"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('cidade')}
                />
              </div>
              {errors.cidade && <span className="text-xs text-primary block mt-1">{errors.cidade.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                {language === 'en-US' ? 'Education' : 'Escolaridade'} <span className="text-primary">*</span>
              </label>
              <div className="relative">
                <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <select
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground transition"
                  {...formRegister('escolaridade')}
                >
                  <option value="">{language === 'en-US' ? 'Select education' : 'Selecione a escolaridade'}</option>
                  {educationOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              {errors.escolaridade && <span className="text-xs text-primary block mt-1">{errors.escolaridade.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                {language === 'en-US' ? 'Educational Institution' : 'Instituição de ensino'} <span className="text-primary">*</span>
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder={language === 'en-US' ? 'University or school' : 'Ex.: UFPB'}
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('college')}
                />
              </div>
              {errors.college && <span className="text-xs text-primary block mt-1">{errors.college.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                {language === 'en-US' ? 'Company' : 'Empresa'}{' '}
                <span className="text-muted-foreground/60 normal-case font-normal">
                  {language === 'en-US' ? '(Optional)' : '(Opcional)'}
                </span>
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder={language === 'en-US' ? 'Where you work' : 'Onde você trabalha'}
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('company')}
                />
              </div>
              {errors.company && <span className="text-xs text-primary block mt-1">{errors.company.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                {language === 'en-US' ? 'Date of Birth' : 'Data de Nascimento'} <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                placeholder="DD/MM/AAAA"
                maxLength={10}
                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground transition"
                {...formRegister('dataNascimento', {
                  onChange: (e) => {
                    let value = e.target.value.replace(/\D/g, '')
                    if (value.length > 8) value = value.slice(0, 8)
                    let formatted = ''
                    if (value.length > 0) {
                      formatted += value.slice(0, 2)
                    }
                    if (value.length > 2) {
                      formatted += '/' + value.slice(2, 4)
                    }
                    if (value.length > 4) {
                      formatted += '/' + value.slice(4, 8)
                    }
                    e.target.value = formatted
                  }
                })}
              />
              {errors.dataNascimento && <span className="text-xs text-primary block mt-1">{errors.dataNascimento.message}</span>}
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                {t('register.contactLabel')}{' '}
                <span className="text-muted-foreground/60 normal-case font-normal">
                  {language === 'en-US' ? '(Optional)' : '(Opcional)'}
                </span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder={language === 'en-US' ? 'Name and Phone number (optional)' : 'Nome do contato e telefone (opcional)'}
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('contato')}
                />
              </div>
              {errors.contato && <span className="text-xs text-primary block mt-1">{errors.contato.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">{t('register.passwordLabel')} <span className="text-primary">*</span></label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  type="password"
                  placeholder="••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('password')}
                />
              </div>
              {errors.password && <span className="text-xs text-primary block mt-1">{errors.password.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                {language === 'en-US' ? 'Confirm Password' : 'Confirmar Senha'} <span className="text-primary">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  type="password"
                  placeholder="••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('passwordConfirmation')}
                />
              </div>
              {errors.passwordConfirmation && <span className="text-xs text-primary block mt-1">{errors.passwordConfirmation.message}</span>}
            </div>
          </div>

          <div className="space-y-3 mt-4 border-t border-border pt-4">
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="networking-consent"
                className="w-4.5 h-4.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-offset-background cursor-pointer"
                {...formRegister('optInNetworking')}
              />
              <label htmlFor="networking-consent" className="text-xs font-semibold text-muted-foreground leading-relaxed cursor-pointer select-none">
                {t('register.networkingLabel')}
              </label>
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="newsletter-consent"
                className="w-4.5 h-4.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-offset-background cursor-pointer"
                {...formRegister('optInNewsletter')}
              />
              <label htmlFor="newsletter-consent" className="text-xs font-semibold text-muted-foreground leading-relaxed cursor-pointer select-none">
                {t('register.newsletterLabel')}
              </label>
            </div>

            <div className="flex items-start gap-2.5 pt-2">
              <input
                type="checkbox"
                id="lgpd-consent"
                className="mt-1 w-4.5 h-4.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-offset-background cursor-pointer"
                {...formRegister('lgpdAccepted')}
              />
              <label htmlFor="lgpd-consent" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
                {language === 'en-US' ? 'I accept and agree to the ' : 'Aceito e concordo com os '}
                <a
                  href={`${import.meta.env.VITE_LANDING_URL || 'http://localhost:5000'}/privacidade`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-semibold"
                >
                  {language === 'en-US' ? 'Terms of Use and Privacy Policy' : 'Termos de Uso e a Política de Privacidade'}
                </a>{' '}
                {language === 'en-US'
                  ? 'in accordance with LGPD (General Data Protection Law - Law No. 13,709/18). The data provided will be used exclusively for the purpose of organizing, communicating, and credentialing Debian Day Paraíba 2026.'
                  : 'em conformidade com a LGPD (Lei Geral de Proteção de Dados - Lei nº 13.709/18). Os dados informados serão utilizados exclusivamente para fins de organização, comunicação e credenciamento do Debian Day Paraíba 2026.'
                }
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-primary hover:bg-primary/95 active:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition-all shadow-md hover:shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {t('register.registering')}
              </>
            ) : (
              t('register.registerButton')
            )}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-muted-foreground text-sm">
            {t('register.hasAccount')}{' '}
            <Link to="/login" className="text-primary hover:text-primary/90 font-semibold transition">
              {t('register.loginLink')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
