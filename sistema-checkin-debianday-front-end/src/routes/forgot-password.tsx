import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { authService } from '../features/auth/services/auth.service'
import { Mail, Loader2, AlertCircle, CheckCircle2, ArrowLeft, Clock } from 'lucide-react'

export const Route = createFileRoute('/forgot-password')({
  component: ForgotPasswordComponent,
})

function ForgotPasswordComponent() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-card border border-border p-8 rounded-2xl shadow-xl relative z-10 text-center">
        <div className="p-4 bg-primary/10 text-primary border border-primary/20 rounded-full w-fit mx-auto mb-6">
          <AlertCircle className="w-8 h-8" />
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-foreground mb-2">
          Redefinição de Senha
        </h2>

        <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
          A redefinição automática de senha está temporariamente desativada. Para recuperar seu acesso, por favor entre em contato diretamente com a organização pelo Telegram.
        </p>

        <a
          href="https://t.me/JOHNMOREIRAPINTO"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3.5 px-6 bg-primary hover:bg-primary/95 text-primary-foreground font-semibold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mb-4"
        >
          Falar com @JOHNMOREIRAPINTO no Telegram
        </a>

        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para o Login
        </Link>
      </div>
    </div>
  )
}
