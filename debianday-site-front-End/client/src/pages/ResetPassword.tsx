import React, { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { KeyRound, Mail, Lock, CheckCircle2, AlertCircle, ArrowLeft, Clock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { trpc } from '@/lib/trpc';

export default function ResetPassword() {
  const { language } = useLanguage();
  const [token, setToken] = useState<string | null>(null);

  // Form states
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Feedback states
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Extract ?token= from query parameters
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tokenParam = params.get('token');
      if (tokenParam) {
        setToken(tokenParam);
      }
    }
  }, []);

  // tRPC Mutations
  const requestResetMutation = trpc.auth.requestPasswordReset.useMutation({
    onSuccess: (data) => {
      setRequestSuccess(data.message);
      setErrorMessage(null);
    },
    onError: (err) => {
      setErrorMessage(err.message || 'Falha ao solicitar recuperação de senha.');
      setRequestSuccess(null);
    },
  });

  const resetPasswordMutation = trpc.auth.resetPassword.useMutation({
    onSuccess: (data) => {
      setResetSuccess(data.message);
      setErrorMessage(null);
    },
    onError: (err) => {
      setErrorMessage(err.message || 'Falha ao redefinir a senha.');
      setResetSuccess(null);
    },
  });

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setErrorMessage(null);
    setRequestSuccess(null);
    requestResetMutation.mutate({ email });
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) return;

    if (newPassword.length < 6) {
      setErrorMessage(language === 'en-US' ? 'Password must be at least 6 characters.' : 'A senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage(language === 'en-US' ? 'Passwords do not match.' : 'As senhas não coincidem.');
      return;
    }

    if (!token) return;

    setErrorMessage(null);
    setResetSuccess(null);
    resetPasswordMutation.mutate({ token, newPassword });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-slate-200 flex flex-col transition-colors duration-300">
      <Navigation />

      <main className="flex-1 max-w-md w-full mx-auto px-4 py-12 pt-28 md:pt-32 flex flex-col justify-center">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 dark:bg-red-955/20 text-red-655 dark:text-red-400 text-xs font-bold tracking-wider uppercase border border-red-100 dark:border-red-900/35 mb-4 shadow-sm">
            <KeyRound className="w-4 h-4" /> {token ? (language === 'en-US' ? 'Set New Password' : 'Criar Nova Senha') : (language === 'en-US' ? 'Password Recovery' : 'Recuperação de Senha')}
          </div>
          
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-2">
            {token 
              ? (language === 'en-US' ? 'Redefine Your Password' : 'Redefinir Senha') 
              : (language === 'en-US' ? 'Forgot Your Password?' : 'Esqueceu sua senha?')}
          </h1>

          <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mx-auto">
            {token
              ? (language === 'en-US' ? 'Enter your new password below.' : 'Digite sua nova senha abaixo para atualizar a sua conta.')
              : (language === 'en-US' ? 'Enter your email to receive a single-use reset link (expires in 15 minutes).' : 'Informe o seu e-mail cadastrado para receber um link de uso único válido por 15 minutos.')}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-lg relative overflow-hidden">
          
          {/* Global Error Banner */}
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-955/20 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300 text-xs flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
              <div>
                <p className="font-bold">{language === 'en-US' ? 'Attention' : 'Atenção'}</p>
                <p className="mt-0.5 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Mode A: Request Reset Link (No token in URL) */}
          {!token && (
            <>
              {requestSuccess ? (
                <div className="text-center py-4 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-955/20 border border-emerald-200 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    {language === 'en-US' ? 'Solicitação Enviada!' : 'Solicitação Enviada!'}
                  </h3>

                  <p className="text-xs text-gray-600 dark:text-slate-400 leading-relaxed bg-gray-50 dark:bg-slate-950 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                    {requestSuccess}
                  </p>

                  <div className="flex items-center justify-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-955/20 p-3 rounded-xl border border-amber-100 dark:border-amber-900/30">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{language === 'en-US' ? 'Link expires in 15 minutes' : 'O link é de uso único e expira em 15 minutos.'}</span>
                  </div>

                  <a
                    href="/"
                    className="inline-flex items-center gap-2 mt-4 text-xs font-bold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {language === 'en-US' ? 'Back to Home' : 'Voltar ao Início'}
                  </a>
                </div>
              ) : (
                <form onSubmit={handleRequestSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-slate-300 mb-2">
                      {language === 'en-US' ? 'Email Address' : 'E-mail Cadastrado'}
                    </label>
                    <div className="relative">
                      <Mail className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seu.email@exemplo.com"
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-red-600 dark:focus:border-red-500 transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={requestResetMutation.isPending}
                    className="w-full py-3.5 px-4 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-red-600/10 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {requestResetMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{language === 'en-US' ? 'Sending...' : 'Enviando...'}</span>
                      </>
                    ) : (
                      <span>{language === 'en-US' ? 'Send Recovery Link' : 'Enviar Link de Recuperação'}</span>
                    )}
                  </button>

                  <div className="text-center pt-2">
                    <a
                      href="/"
                      className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white font-medium transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      {language === 'en-US' ? 'Back to Home' : 'Voltar para a página inicial'}
                    </a>
                  </div>
                </form>
              )}
            </>
          )}

          {/* Mode B: Set New Password (Token in URL) */}
          {token && (
            <>
              {resetSuccess ? (
                <div className="text-center py-4 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-955/20 border border-emerald-200 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    {language === 'en-US' ? 'Senha Alterada!' : 'Senha Redefinida!'}
                  </h3>

                  <p className="text-xs text-gray-600 dark:text-slate-400 leading-relaxed bg-gray-50 dark:bg-slate-950 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                    {resetSuccess}
                  </p>

                  <a
                    href="/"
                    className="inline-block w-full py-3.5 px-4 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-red-600/10 cursor-pointer"
                  >
                    {language === 'en-US' ? 'Go to Home' : 'Ir para o Início'}
                  </a>
                </div>
              ) : (
                <form onSubmit={handleResetSubmit} className="space-y-5">
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-955/20 border border-amber-100 dark:border-amber-900/30 text-amber-700 dark:text-amber-300 text-xs">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{language === 'en-US' ? 'Validating single-use token (15 min)' : 'Token de uso único válido por 15 minutos.'}</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-slate-300 mb-2">
                      {language === 'en-US' ? 'New Password' : 'Nova Senha'}
                    </label>
                    <div className="relative">
                      <Lock className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-red-600 dark:focus:border-red-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-slate-300 mb-2">
                      {language === 'en-US' ? 'Confirm New Password' : 'Confirmar Nova Senha'}
                    </label>
                    <div className="relative">
                      <Lock className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-red-600 dark:focus:border-red-500 transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={resetPasswordMutation.isPending}
                    className="w-full py-3.5 px-4 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-red-600/10 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {resetPasswordMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{language === 'en-US' ? 'Saving...' : 'Salvando...'}</span>
                      </>
                    ) : (
                      <span>{language === 'en-US' ? 'Update Password' : 'Redefinir Minha Senha'}</span>
                    )}
                  </button>
                </form>
              )}
            </>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}
