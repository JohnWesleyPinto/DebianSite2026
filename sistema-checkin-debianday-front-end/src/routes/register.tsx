import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema, type RegisterInput } from '../features/auth/schemas/auth.schema'
import { useRegister } from '../features/auth/hooks/useAuthActions'
import { User, Mail, Lock, Phone, MapPin, ShieldAlert, CreditCard, Loader2 } from 'lucide-react'

export const Route = createFileRoute('/register')({
  component: RegisterComponent,
})

function RegisterComponent() {
  const navigate = useNavigate()
  const { mutate: registerUser, isPending } = useRegister()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [lgpdAccepted, setLgpdAccepted] = useState(false)
  const [lgpdError, setLgpdError] = useState(false)

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'PARTICIPANT',
    },
  })

  const onSubmit = (data: RegisterInput) => {
    if (!lgpdAccepted) {
      setLgpdError(true)
      return
    }
    setLgpdError(false)
    setErrorMsg(null)
    registerUser(data, {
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
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Criar uma conta</h2>
          <p className="text-muted-foreground text-sm mt-1">Participe do DebianDay PB 2026 e monte sua programação</p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3 text-primary text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-medium text-foreground">Erro de cadastro: </span>
              {errorMsg}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Nome Completo</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder="Seu nome completo"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('name')}
                />
              </div>
              {errors.name && <span className="text-xs text-primary block mt-1">{errors.name.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">E-mail</label>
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
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('password')}
                />
              </div>
              {errors.password && <span className="text-xs text-primary block mt-1">{errors.password.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">CPF (Apenas números)</label>
              <div className="relative">
                <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder="111.222.333-44"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('cpf')}
                />
              </div>
              {errors.cpf && <span className="text-xs text-primary block mt-1">{errors.cpf.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Telefone</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder="(83) 99999-8888"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('telefone')}
                />
              </div>
              {errors.telefone && <span className="text-xs text-primary block mt-1">{errors.telefone.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Cidade</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder="Cidade - UF"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('cidade')}
                />
              </div>
              {errors.cidade && <span className="text-xs text-primary block mt-1">{errors.cidade.message}</span>}
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Contato de Emergência</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  placeholder="Nome do contato e telefone"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('contato')}
                />
              </div>
              {errors.contato && <span className="text-xs text-primary block mt-1">{errors.contato.message}</span>}
            </div>
          </div>

          <div className="space-y-3 mt-4 border-t border-border pt-4">
            <div className="flex items-start gap-2.5">
              <input
                type="checkbox"
                id="lgpd-consent"
                checked={lgpdAccepted}
                onChange={(e) => {
                  setLgpdAccepted(e.target.checked)
                  if (e.target.checked) setLgpdError(false)
                }}
                className="mt-1 w-4.5 h-4.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-offset-background cursor-pointer"
              />
              <label htmlFor="lgpd-consent" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
                Aceito e concordo com os{' '}
                <a
                  href="http://localhost:5000/privacidade"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-semibold"
                >
                  Termos de Uso e a Política de Privacidade
                </a>{' '}
                em conformidade com a LGPD (Lei Geral de Proteção de Dados - Lei nº 13.709/18). Os dados informados serão utilizados exclusivamente para fins de organização, comunicação e credenciamento do Debian Day Paraíba 2026.
              </label>
            </div>
            {lgpdError && (
              <span className="text-xs text-primary block font-semibold">
                Você deve aceitar a Política de Privacidade para se cadastrar.
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-primary hover:bg-primary/95 active:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition-all shadow-md hover:shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Cadastrando...
              </>
            ) : (
              'Cadastrar e Entrar'
            )}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-muted-foreground text-sm">
            Já tem uma conta?{' '}
            <Link to="/login" className="text-primary hover:text-primary/90 font-semibold transition">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
