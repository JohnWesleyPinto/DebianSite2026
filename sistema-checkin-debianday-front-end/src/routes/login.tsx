import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginInput } from '../features/auth/schemas/auth.schema'
import { useLogin } from '../features/auth/hooks/useAuthActions'
import { useAuth } from '../features/auth/context/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Lock, Mail, Loader2, AlertCircle } from 'lucide-react'

export const Route = createFileRoute('/login')({
  component: LoginComponent,
})

function LoginComponent() {
  const navigate = useNavigate()
  const { mutate: login, isPending } = useLogin()
  const { isAuthenticated, isLoading } = useAuth()
  const { t } = useLanguage()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      const searchParams = new URLSearchParams(window.location.search)
      const redirectUrl = searchParams.get('redirect')
      if (redirectUrl) {
        window.location.href = redirectUrl
      } else {
        navigate({ to: '/tickets' })
      }
    }
  }, [isLoading, isAuthenticated, navigate])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = (data: LoginInput) => {
    setErrorMsg(null)
    login(data, {
      onSuccess: () => {
        const searchParams = new URLSearchParams(window.location.search)
        const redirectUrl = searchParams.get('redirect')
        if (redirectUrl) {
          window.location.href = redirectUrl
        } else {
          navigate({ to: '/tickets' })
        }
      },
      onError: (err: any) => {
        const message = err.response?.data?.error || err.message || 'Falha ao autenticar'
        setErrorMsg(message)
      },
    })
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-card border border-border p-8 rounded-2xl shadow-xl relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t('login.title')}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('login.subtitle')}</p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3 text-primary text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-medium text-foreground">Error: </span>
              {errorMsg}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">{t('login.emailLabel')}</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/60" />
              <input
                type="email"
                placeholder="exemplo@debianday.com"
                className="w-full pl-11 pr-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-foreground placeholder-muted-foreground/50 transition"
                {...register('email')}
              />
            </div>
            {errors.email && (
              <span className="text-xs text-primary flex items-center gap-1 mt-1">
                {errors.email.message}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">{t('login.passwordLabel')}</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/60" />
              <input
                type="password"
                placeholder="••••••"
                className="w-full pl-11 pr-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-foreground placeholder-muted-foreground/50 transition"
                {...register('password')}
              />
            </div>
            {errors.password && (
              <span className="text-xs text-primary flex items-center gap-1 mt-1">
                {errors.password.message}
              </span>
            )}
            <div className="flex justify-end pt-1">
              <a
                href="https://t.me/+SJe0ZM5Odd9hZDBh"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline font-medium"
              >
                Esqueceu a senha?
              </a>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-primary hover:bg-primary/95 active:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition-all shadow-md hover:shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {t('login.loggingIn')}
              </>
            ) : (
              t('login.loginButton')
            )}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-muted-foreground text-sm">
            {t('login.noAccount')}{' '}
            <Link to="/register" className="text-primary hover:text-primary/90 font-semibold transition">
              {t('login.registerLink')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
