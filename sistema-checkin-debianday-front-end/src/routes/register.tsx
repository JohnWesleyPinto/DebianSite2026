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
  const [otherCampus, setOtherCampus] = useState('')
  const [otherCampusError, setOtherCampusError] = useState<string | null>(null)

  const {
    register: formRegister,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'PARTICIPANT',
      sigaa: false,
      lgpdAccepted: false,
    },
  })

  const watchSigaa = watch('sigaa')
  const watchCampus = watch('campus')

  const onSubmit = (data: RegisterInput) => {
    setErrorMsg(null)
    setOtherCampusError(null)

    if (watchCampus === 'Outra Instituição') {
      const trimmed = otherCampus.trim()
      if (!trimmed) {
        setOtherCampusError('Por favor, informe o nome da sua instituição')
        return
      }
      if (trimmed.length > 100) {
        setOtherCampusError('O nome da instituição deve ter no máximo 100 caracteres')
        return
      }
      data.campus = trimmed
    }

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
                  maxLength={14}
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
                  maxLength={15}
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

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Idade</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  type="number"
                  placeholder="Ex: 20"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  {...formRegister('idade')}
                />
              </div>
              {errors.idade && <span className="text-xs text-primary block mt-1">{errors.idade.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Escolaridade</label>
              <div className="relative">
                <select
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground transition cursor-pointer appearance-none"
                  {...formRegister('escolaridade')}
                >
                  <option value="">Selecione sua escolaridade</option>
                  <option value="Ensino Fundamental">Ensino Fundamental</option>
                  <option value="Ensino Médio">Ensino Médio</option>
                  <option value="Ensino Técnico">Ensino Técnico</option>
                  <option value="Ensino Superior Incompleto">Ensino Superior Incompleto</option>
                  <option value="Ensino Superior Completo">Ensino Superior Completo</option>
                  <option value="Pós-Graduação">Pós-Graduação</option>
                </select>
              </div>
              {errors.escolaridade && <span className="text-xs text-primary block mt-1">{errors.escolaridade.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Campus</label>
              <div className="relative">
                <select
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground transition cursor-pointer appearance-none"
                  {...formRegister('campus')}
                >
                  <option value="">Selecione o Campus</option>
                  <option value="UFPB - Campus I (João Pessoa)">UFPB - Campus I (João Pessoa)</option>
                  <option value="UFPB - Campus II (Areia)">UFPB - Campus II (Areia)</option>
                  <option value="UFPB - Campus III (Bananeiras)">UFPB - Campus III (Bananeiras)</option>
                  <option value="UFPB - Campus IV (Litoral Norte)">UFPB - Campus IV (Litoral Norte)</option>
                  <option value="IFPB - Campus João Pessoa">IFPB - Campus João Pessoa</option>
                  <option value="UNIESP">UNIESP</option>
                  <option value="Outra Instituição">Outra Instituição</option>
                  <option value="Não se aplica">Não se aplica / Nenhum</option>
                </select>
              </div>
              {errors.campus && <span className="text-xs text-primary block mt-1">{errors.campus.message}</span>}
            </div>

            {watchCampus === 'Outra Instituição' && (
              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Nome da Instituição / Campus</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Informe o nome da instituição/campus"
                    value={otherCampus}
                    onChange={(e) => setOtherCampus(e.target.value)}
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition"
                  />
                </div>
                {otherCampusError && <span className="text-xs text-primary block mt-1">{otherCampusError}</span>}
              </div>
            )}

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
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="sigaa-consent"
                className="w-4.5 h-4.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-offset-background cursor-pointer"
                {...formRegister('sigaa')}
              />
              <label htmlFor="sigaa-consent" className="text-xs font-semibold text-muted-foreground leading-relaxed cursor-pointer select-none">
                Vou me credenciar via SIGAA (necessário para obter horas complementares e certificado acadêmico)
              </label>
            </div>

            {watchSigaa && (
              <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex flex-col gap-1 text-primary text-xs">
                <span className="font-bold">Aviso sobre o SIGAA:</span>
                <p className="opacity-90">
                  Para que suas horas acadêmicas sejam validadas, você também deve efetuar sua inscrição oficial na plataforma do SIGAA da UFPB. Acesse:{' '}
                  <a
                    href="https://sigaa.ufpb.br"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-bold hover:text-foreground transition"
                  >
                    sigaa.ufpb.br
                  </a>.
                </p>
              </div>
            )}

            <div className="flex items-start gap-2.5 pt-2">
              <input
                type="checkbox"
                id="lgpd-consent"
                className="mt-1 w-4.5 h-4.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-offset-background cursor-pointer"
                {...formRegister('lgpdAccepted')}
              />
              <label htmlFor="lgpd-consent" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
                Aceito e autorizo o compartilhamento de meus dados de contato (e-mail e telefone) para fins de networking e relatórios. Estou ciente de que as informações coletadas poderão ser utilizadas pelo comitê organizador para envio de comunicações de novas edições do evento, em conformidade com a LGPD (Lei nº 13.709/18).
                <br />
                <span className="text-[10px] text-muted-foreground/80 block mt-1">
                  * Caso desmarque este termo, você ainda poderá se cadastrar e fazer login normalmente, mas seus dados de contato não serão compartilhados externamente nas listagens ou networking. Veja a nossa{' '}
                  <a
                    href="http://localhost:5000/privacidade"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline font-semibold"
                  >
                    Política de Privacidade
                  </a>.
                </span>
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
