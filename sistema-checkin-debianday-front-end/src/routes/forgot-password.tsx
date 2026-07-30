import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { authService } from '../features/auth/services/auth.service'
import { Mail, Loader2, AlertCircle, CheckCircle2, ArrowLeft, Clock } from 'lucide-react'

export const Route = createFileRoute('/forgot-password')({
  component: ForgotPasswordComponent,
})

function ForgotPasswordComponent() {
  const [email, setEmail] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setIsPending(true)
    setErrorMsg(null)
    setSuccessMsg(null)

    try {
      const res = await authService.requestPasswordReset(email)
      setSuccessMsg(res.message)
    } catch (err: any) {
      const message = err.response?.data?.error || err.message || 'Falha ao solicitar recuperação'
      setErrorMsg(message)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-card border border-border p-8 rounded-2xl shadow-xl relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Recuperação de Senha</h2>
          <p className="text-muted-foreground text-sm mt-1">Informe seu e-mail para receber o link de redefinição (válido por 15 min)</p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3 text-primary text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-medium text-foreground">Atenção: </span>
              {errorMsg}
            </div>
          </div>
        )}

        {successMsg ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-bold text-foreground">Solicitação Enviada!</h3>

            <p className="text-xs text-muted-foreground leading-relaxed bg-background p-4 rounded-xl border border-border">
              {successMsg}
            </p>

            <div className="flex items-center justify-center gap-1.5 text-xs text-amber-500 font-semibold bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
              <Clock className="w-4 h-4 shrink-0" />
              <span>O link é de uso único e expira em 15 minutos.</span>
            </div>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 mt-4 text-xs font-bold text-primary hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">E-mail Cadastrado</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/60" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@debianday.com"
                  className="w-full pl-11 pr-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-foreground placeholder-muted-foreground/50 transition"
                />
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
                  Enviando...
                </>
              ) : (
                'Enviar Link de Recuperação'
              )}
            </button>

            <div className="text-center pt-2">
              <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition">
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar para o Login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
