import { createFileRoute, Link } from '@tanstack/react-router'
import { useEventsQuery, useRegisterToEventMutation } from '@/features/events/hooks/useEvents'
import { useTicketsQuery, useUnsubscribeFromEventMutation } from '@/features/tickets/hooks/useTickets'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Calendar, MapPin, Sparkles, Loader2, CheckCircle, Search, AlertTriangle, ArrowRight, X, Wheat } from 'lucide-react'
import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

const formatPhoneNumber = (value: string): string => {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 0) return ''
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`
}

export const Route = createFileRoute('/_authenticated/events')({
  component: EventsPage,
})

function EventsPage() {
  const { user } = useAuth()
  const { language } = useLanguage()
  const [searchTerm, setSearchTerm] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const { data: events, isLoading: eventsLoading, error: eventsError } = useEventsQuery()
  const { data: tickets, isLoading: ticketsLoading } = useTicketsQuery()
  const { mutate: registerToEvent, isPending: registering } = useRegisterToEventMutation()
  const { mutate: unsubscribeFromEvent, isPending: unsubscribing } = useUnsubscribeFromEventMutation()

  // Donation Modal States
  const [donationModalOpen, setDonationModalOpen] = useState(false)
  const [pendingEventId, setPendingEventId] = useState<number | null>(null)
  const [pendingEventTitle, setPendingEventTitle] = useState<string>('')
  const [termsAccepted, setTermsAccepted] = useState(false)

  // Custom Registration Fields
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [professionalStatus, setProfessionalStatus] = useState('')
  const [company, setCompany] = useState('')
  const [sigEventosChecked, setSigEventosChecked] = useState(false)
  const [modalFormError, setModalFormError] = useState<string | null>(null)
  const [unsubscribePendingTicketId, setUnsubscribePendingTicketId] = useState<number | null>(null)

  const handleRegisterClick = (eventId: number, eventTitle: string) => {
    setPendingEventId(eventId)
    setPendingEventTitle(eventTitle)
    setTermsAccepted(false)
    setEmergencyPhone('')
    setProfessionalStatus('')
    setCompany('')
    setSigEventosChecked(false)
    setModalFormError(null)
    setDonationModalOpen(true)
  }

  const handleConfirmDonationAndRegister = () => {
    if (!pendingEventId) return
    if (!termsAccepted) {
      setModalFormError(language === 'en-US' ? 'You must accept the terms of participation' : 'Você deve aceitar os termos de participação')
      return
    }
    if (!emergencyPhone || emergencyPhone.trim() === '') {
      setModalFormError(language === 'en-US' ? 'Emergency phone is required' : 'Telefone de emergência é obrigatório')
      return
    }
    if (!professionalStatus || professionalStatus === '') {
      setModalFormError(language === 'en-US' ? 'Professional status is required' : 'Situação profissional é obrigatória')
      return
    }

    setErrorMsg(null)
    setSuccessMsg(null)
    setModalFormError(null)

    registerToEvent(
      {
        eventId: pendingEventId,
        donationType: 'FOOD_OR_PIX',
        emergencyPhone,
        professionalStatus,
        company,
        sigaa: sigEventosChecked,
      },
      {
        onSuccess: () => {
          setSuccessMsg(`Inscrição realizada com sucesso no evento "${pendingEventTitle}"!`)
          setDonationModalOpen(false)
          setPendingEventId(null)
          setTimeout(() => setSuccessMsg(null), 5000)
        },
        onError: (err: any) => {
          const message = err.response?.data?.error || err.message || 'Falha ao realizar inscrição'
          setErrorMsg(message)
          setDonationModalOpen(false)
        }
      }
    )
  }

  const handleUnsubscribeFromEvent = (ticketId: number, eventTitle: string) => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setUnsubscribePendingTicketId(ticketId)

    unsubscribeFromEvent(ticketId, {
      onSuccess: () => {
        setSuccessMsg(`Inscrição removida do evento "${eventTitle}".`)
        setTimeout(() => setSuccessMsg(null), 5000)
      },
      onError: (err: any) => {
        const message = err.response?.data?.error || err.message || 'Falha ao remover inscrição'
        setErrorMsg(message)
      },
      onSettled: () => setUnsubscribePendingTicketId(null),
    })
  }

  const formatEventDate = (startStr: string, endStr?: string) => {
    const start = new Date(startStr)
    if (!endStr) {
      return start.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    }
    const end = new Date(endStr)
    
    // Check if it's the Debian Day João Pessoa 2026 event (August 14 to 15, 2026)
    if (start.getFullYear() === 2026 && start.getMonth() === 7 && start.getDate() === 14) {
      return "14 e 15 de agosto de 2026"
    }

    if (start.toDateString() === end.toDateString()) {
      return start.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    }

    if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
      return `${start.getDate()} e ${end.getDate()} de ${start.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}`
    }

    return `${start.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })} a ${end.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}`
  }

  if (eventsLoading || ticketsLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-red-500" />
          <p className="text-muted-foreground">Carregando eventos...</p>
        </div>
      </div>
    )
  }

  if (eventsError) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-red-950/20 border border-red-900/50 rounded-2xl text-center space-y-4">
        <AlertTriangle className="w-12 h-12 mx-auto text-red-500" />
        <h3 className="text-lg font-bold text-white font-mono">Erro ao carregar eventos</h3>
        <p className="text-muted-foreground text-sm">Não foi possível obter a lista de eventos. Por favor, recarregue a página.</p>
      </div>
    )
  }

  // Get active tickets for the user
  const myTickets = tickets?.filter(t => t.participant.id === user?.id && t.status !== 'CANCELLED') || []
  const registeredEventIds = new Set(myTickets.map(t => t.ticketCategory.event.id))

  // Filter events based on search term
  const filteredEvents = events?.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          event.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch && event.status === 'PUBLISHED'
  }) || []

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Eventos Disponíveis</h1>
          <p className="text-muted-foreground text-sm mt-1">Descubra e inscreva-se nos eventos do DebianDay</p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar eventos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground placeholder-muted-foreground/50 transition text-sm"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-2xl text-red-400 text-sm flex items-start gap-3 max-w-2xl">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />
          <div>
            <span className="font-semibold">Erro ao inscrever-se:</span> {errorMsg}
          </div>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-950/30 border border-emerald-900/50 rounded-2xl text-emerald-400 text-sm flex items-start gap-3 max-w-2xl">
          <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-500" />
          <div>
            {successMsg}
          </div>
        </div>
      )}

      {filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredEvents.map((event) => {
            const isRegistered = registeredEventIds.has(event.id)
            const ticket = myTickets.find(t => t.ticketCategory.event.id === event.id)
            const canUnsubscribe = ticket?.status === 'ISSUED'
            return (
              <div
                key={event.id}
                className="relative bg-card border border-border rounded-3xl overflow-hidden hover:border-primary/40 transition-all duration-300 group shadow-lg flex flex-col justify-between"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-primary via-orange-500 to-yellow-500" />

                <div className="p-8 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition">
                        {event.title}
                      </h3>
                      {isRegistered ? (
                        <span className="shrink-0 inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold tracking-wider">
                          <CheckCircle className="w-3.5 h-3.5" />
                          INSCRITO
                        </span>
                      ) : (
                        <span className="shrink-0 inline-flex items-center gap-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold tracking-wider">
                          ABERTO
                        </span>
                      )}
                    </div>

                    <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                      {event.description}
                    </p>
                  </div>

                  <div className="space-y-3 font-medium text-muted-foreground text-sm pt-4 border-t border-border">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4.5 h-4.5 text-red-500 shrink-0" />
                      <span>{formatEventDate(event.startDateTime, event.endDateTime)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4.5 h-4.5 text-red-500 shrink-0" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  </div>

                  <div className="pt-6 flex gap-4 items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      Organizado por: <span className="font-semibold text-foreground">{event.organizer.name}</span>
                    </span>

                    {isRegistered ? (
                      <div className="flex flex-col sm:flex-row gap-2">
                        {canUnsubscribe && ticket && (
                          <AlertDialog>
                            <AlertDialogTrigger
                              disabled={unsubscribing}
                              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-background hover:bg-destructive/10 border border-border hover:border-destructive/25 text-secondary-foreground hover:text-destructive text-sm font-semibold rounded-xl transition cursor-pointer disabled:opacity-50"
                            >
                              {unsubscribePendingTicketId === ticket.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : null}
                              <span>Desinscrever-se</span>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remover inscrição?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Você deixará de participar do evento "{event.title}". As inscrições em atividades deste evento também serão removidas.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Voltar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleUnsubscribeFromEvent(ticket.id, event.title)}
                                  disabled={unsubscribing}
                                >
                                  Confirmar remoção
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                        <Link
                          to="/tickets"
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-secondary hover:bg-muted text-secondary-foreground text-sm font-semibold rounded-xl transition cursor-pointer"
                        >
                          <span>Ver Ingresso</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleRegisterClick(event.id, event.title)}
                        disabled={registering}
                        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition-all shadow-lg hover:shadow-red-900/20 cursor-pointer disabled:opacity-50"
                      >
                        {registering ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Inscrevendo...</span>
                          </>
                        ) : (
                          <span>Inscrever-se</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="max-w-2xl bg-card border border-border rounded-3xl p-12 text-center space-y-6">
          <div className="inline-flex p-4 bg-red-950/20 border border-red-900/30 text-red-500 rounded-2xl">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-foreground">Nenhum evento encontrado</h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Não existem eventos publicados correspondentes aos critérios de busca no momento.
            </p>
          </div>
        </div>
      )}

      {/* Donation Modal */}
      {donationModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
          onClick={() => setDonationModalOpen(false)}
        >
          <div
            className="relative max-w-lg w-full bg-card border border-border rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setDonationModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="text-center space-y-2">
              <div className="inline-flex p-3 bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded-2xl mb-2">
                <Wheat className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-xl text-foreground">
                {language === 'en-US' ? 'Event Registration' : 'Inscrição no Evento'}
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {language === 'en-US'
                  ? 'Complete your registration by filling out the information below.'
                  : 'Complete sua inscrição preenchendo as informações abaixo.'}
              </p>
            </div>

            {/* Notice */}
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded-2xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-500 animate-pulse" />
              <div>
                <span className="font-bold block text-sm">
                  {language === 'en-US' ? 'MANDATORY SOLIDARY DONATION' : 'DOAÇÃO SOLIDÁRIA OBRIGATÓRIA'}
                </span>
                <span className="text-xs">
                  {language === 'en-US'
                    ? 'This event is free but has a mandatory contribution at check-in: bring 2kg of non-perishable food or make a PIX donation (R$10 - R$30) on the day to help @jpgeladeirasolidaria.'
                    : 'Este evento é gratuito, mas possui contribuição obrigatória no credenciamento: traga 2kg de alimento não perecível ou faça uma doação via PIX (de R$ 10 a R$ 30) no dia para ajudar a ONG @jpgeladeirasolidaria.'}
                </span>
              </div>
            </div>

            {/* Custom Fields Form */}
            <div className="space-y-4 pt-2 border-t border-border">
              {/* Emergency Contact */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  {language === 'en-US' ? 'Emergency Phone Number *' : 'Telefone de Emergência *'}
                </label>
                <input
                  type="text"
                  placeholder={language === 'en-US' ? '(83) 99999-9999' : '(83) 99999-9999'}
                  value={emergencyPhone}
                  onChange={(e) => {
                    const formatted = formatPhoneNumber(e.target.value)
                    setEmergencyPhone(formatted.slice(0, 15))
                  }}
                  maxLength={15}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground text-sm"
                />
              </div>

              {/* Professional Status */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  {language === 'en-US' ? 'Professional Status *' : 'Situação Profissional *'}
                </label>
                <select
                  value={professionalStatus}
                  onChange={(e) => setProfessionalStatus(e.target.value)}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground text-sm cursor-pointer"
                >
                  <option value="">{language === 'en-US' ? '-- Select Option --' : '-- Selecione uma opção --'}</option>
                  <option value="Estudante universitário (Graduação/Pós-graduação)">
                    Estudante universitário (Graduação/Pós-graduação)
                  </option>
                  <option value="Buscando a primeira oportunidade (Estágio/Trainee)">
                    Buscando a primeira oportunidade (Estágio/Trainee)
                  </option>
                  <option value="Profissional Júnior (0 a 2 anos de experiência)">
                    Profissional Júnior (0 a 2 anos de experiência)
                  </option>
                  <option value="Profissional Pleno (3 a 5 anos de experiência)">
                    Profissional Pleno (3 a 5 anos de experiência)
                  </option>
                  <option value="Profissional Sênior (mais de 5 anos de experiência)">
                    Profissional Sênior (mais de 5 anos de experiência)
                  </option>
                  <option value="Em transição de carreira">
                    Em transição de carreira
                  </option>
                  <option value="Desempregado / Buscando recolocação no mercado">
                    Desempregado / Buscando recolocação no mercado
                  </option>
                  <option value="Empreendedor / Dono do próprio negócio">
                    Empreendedor / Dono do próprio negócio
                  </option>
                  <option value="Freelancer / Profissional Autônomo">
                    Freelancer / Profissional Autônomo
                  </option>
                  <option value="Servidor Público">
                    Servidor Público
                  </option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  {language === 'en-US' ? 'Company' : 'Empresa onde trabalha'}
                </label>
                <input
                  type="text"
                  placeholder={language === 'en-US' ? 'Company name' : 'Nome da empresa'}
                  value={company}
                  onChange={(e) => setCompany(e.target.value.slice(0, 100))}
                  maxLength={100}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:border-primary text-foreground text-sm"
                />
              </div>

              {/* Academic/sigEventos Checkbox */}
              <div className="flex items-start gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="sigeventos-checkbox"
                  checked={sigEventosChecked}
                  onChange={(e) => setSigEventosChecked(e.target.checked)}
                  className="mt-1 w-4.5 h-4.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-offset-background cursor-pointer"
                />
                <label htmlFor="sigeventos-checkbox" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
                  {language === 'en-US' ? (
                    <>
                      For academic complementary hours, you must register at{' '}
                      <a href="https://sigeventos.ufpb.br/" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary transition font-bold">
                        sigeventos.ufpb.br
                      </a>
                    </>
                  ) : (
                    <>
                      Para poder receber horas complementares acadêmicas, deve se cadastrar no{' '}
                      <a href="https://sigeventos.ufpb.br/" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary transition font-bold">
                        sigeventos.ufpb.br
                      </a>
                    </>
                  )}
                </label>
              </div>

              {/* Terms of Use and Donation Confirmation Checkbox */}
              <div className="flex items-start gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="terms-checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1 w-4.5 h-4.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-offset-background cursor-pointer"
                />
                <label htmlFor="terms-checkbox" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none font-semibold text-foreground">
                  {language === 'en-US'
                    ? 'I accept the terms of participation and confirm that I will bring 2kg of food or make a PIX donation at check-in on the day of the event. *'
                    : 'Eu confirmo que vou levar 2kg de alimento não perecível ou fazer a doação via PIX no dia do credenciamento. *'}
                </label>
              </div>
            </div>

            {/* Error Message inside modal */}
            {modalFormError && (
              <div className="text-xs text-red-500 font-semibold bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl">
                {modalFormError}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setDonationModalOpen(false)}
                className="flex-1 py-3 bg-secondary border border-border text-foreground hover:bg-muted font-bold rounded-xl transition cursor-pointer text-sm"
              >
                {language === 'en-US' ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                onClick={handleConfirmDonationAndRegister}
                disabled={!termsAccepted || registering}
                className="flex-1 py-3 bg-primary hover:bg-primary/95 disabled:opacity-50 text-primary-foreground font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-md text-sm"
              >
                {registering && <Loader2 className="w-4 h-4 animate-spin" />}
                {language === 'en-US' ? 'Confirm & Register' : 'Confirmar e Inscrever'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
