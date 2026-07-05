import { createFileRoute, Link } from '@tanstack/react-router'
import { useEventsQuery, useRegisterToEventMutation } from '@/features/events/hooks/useEvents'
import { useTicketsQuery } from '@/features/tickets/hooks/useTickets'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Calendar, MapPin, Sparkles, Loader2, CheckCircle, Search, AlertTriangle, ArrowRight, X, Wheat, CreditCard as CreditCardIcon } from 'lucide-react'
import { useState } from 'react'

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

  // Donation Modal States
  const [donationModalOpen, setDonationModalOpen] = useState(false)
  const [pendingEventId, setPendingEventId] = useState<number | null>(null)
  const [pendingEventTitle, setPendingEventTitle] = useState<string>('')
  const [selectedDonationType, setSelectedDonationType] = useState<'FOOD' | 'PIX' | null>(null)

  const handleRegisterClick = (eventId: number, eventTitle: string) => {
    setPendingEventId(eventId)
    setPendingEventTitle(eventTitle)
    setSelectedDonationType(null)
    setDonationModalOpen(true)
  }

  const handleConfirmDonationAndRegister = () => {
    if (!pendingEventId || !selectedDonationType) return
    setErrorMsg(null)
    setSuccessMsg(null)
    registerToEvent(
      { eventId: pendingEventId, donationType: selectedDonationType },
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
          <p className="text-slate-400">Carregando eventos...</p>
        </div>
      </div>
    )
  }

  if (eventsError) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-red-950/20 border border-red-900/50 rounded-2xl text-center space-y-4">
        <AlertTriangle className="w-12 h-12 mx-auto text-red-500" />
        <h3 className="text-lg font-bold text-white font-mono">Erro ao carregar eventos</h3>
        <p className="text-slate-400 text-sm">Não foi possível obter a lista de eventos. Por favor, recarregue a página.</p>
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
          <h1 className="text-3xl font-black tracking-tight text-white">Eventos Disponíveis</h1>
          <p className="text-slate-400 text-sm mt-1">Descubra e inscreva-se nos eventos do DebianDay</p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar eventos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900/60 border border-slate-800 rounded-xl focus:outline-none focus:border-red-600 text-slate-200 placeholder-slate-550 transition text-sm"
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
            return (
              <div
                key={event.id}
                className="relative bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden hover:border-slate-700/80 transition-all duration-300 group shadow-lg flex flex-col justify-between"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-red-650 via-orange-550 to-yellow-500" />

                <div className="p-8 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="text-xl font-bold text-white group-hover:text-red-400 transition">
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

                    <p className="text-slate-400 text-sm line-clamp-3 leading-relaxed">
                      {event.description}
                    </p>
                  </div>

                  <div className="space-y-3 font-medium text-slate-350 text-sm pt-4 border-t border-slate-850">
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
                    <span className="text-xs text-slate-500">
                      Organizado por: <span className="font-semibold text-slate-450">{event.organizer.name}</span>
                    </span>

                    {isRegistered ? (
                      <Link
                        to="/tickets"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-755 text-white text-sm font-semibold rounded-xl transition cursor-pointer"
                      >
                        <span>Ver Ingresso</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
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
        <div className="max-w-2xl bg-slate-900/30 border border-slate-850 rounded-3xl p-12 text-center space-y-6">
          <div className="inline-flex p-4 bg-red-950/20 border border-red-900/30 text-red-500 rounded-2xl">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Nenhum evento encontrado</h2>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              Não existem eventos publicados correspondentes aos critérios de busca no momento.
            </p>
          </div>
        </div>
      )}

      {/* Donation Modal */}
      {donationModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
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
              <div className="inline-flex p-3 bg-amber-50 border border-amber-200 text-amber-600 rounded-2xl mb-2">
                <Wheat className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-xl text-foreground">
                {language === 'en-US' ? 'Contribution Required' : 'Contribuição Obrigatória'}
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {language === 'en-US'
                  ? 'To validate your check-in on the event day, you must contribute with one of the options below:'
                  : 'Para validar seu credenciamento no dia do evento, você deve contribuir com uma das opções abaixo:'}
              </p>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Alimento */}
              <button
                onClick={() => setSelectedDonationType('FOOD')}
                className={`flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                  selectedDonationType === 'FOOD'
                    ? 'border-amber-500 bg-amber-50 shadow-md shadow-amber-100'
                    : 'border-border bg-card hover:border-amber-300 hover:bg-amber-50/40'
                }`}
              >
                <div className={`p-3 rounded-xl ${
                  selectedDonationType === 'FOOD' ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-600'
                }`}>
                  <Wheat className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-foreground text-sm">
                    {language === 'en-US' ? '2kg Non-perishable Food' : '2kg de Alimento Não Perecível'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {language === 'en-US'
                      ? 'Bring on the day of the event'
                      : 'Trazer no dia do credenciamento'}
                  </p>
                </div>
                {selectedDonationType === 'FOOD' && (
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-600 border border-amber-300 bg-amber-50 px-2 py-0.5 rounded-full">
                    {language === 'en-US' ? 'Selected' : 'Selecionado'}
                  </div>
                )}
              </button>

              {/* PIX */}
              <button
                onClick={() => setSelectedDonationType('PIX')}
                className={`flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                  selectedDonationType === 'PIX'
                    ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                    : 'border-border bg-card hover:border-primary/40 hover:bg-primary/5'
                }`}
              >
                <div className={`p-3 rounded-xl ${
                  selectedDonationType === 'PIX' ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'
                }`}>
                  <CreditCardIcon className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-foreground text-sm">
                    {language === 'en-US' ? 'PIX Donation' : 'Doação via PIX'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {language === 'en-US'
                      ? 'R$ 10 to R$ 30 (depending on food)'
                      : 'De R$ 10 a R$ 30 (a depender do alimento)'}
                  </p>
                </div>
                {selectedDonationType === 'PIX' && (
                  <div className="text-[10px] font-black uppercase tracking-wider text-primary border border-primary/30 bg-primary/5 px-2 py-0.5 rounded-full">
                    {language === 'en-US' ? 'Selected' : 'Selecionado'}
                  </div>
                )}
              </button>
            </div>

            {/* Notice */}
            <div className="p-3 bg-amber-50 border border-amber-200/60 rounded-xl flex items-start gap-2 text-xs text-amber-800">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                {language === 'en-US'
                  ? 'This contribution is required at check-in to confirm your attendance. All donations will be delivered to the NGO @jpgeladeirasolidaria as part of our 2026 support campaign.'
                  : 'Esta contribuição será verificada no credenciamento para confirmar sua presença. Todo valor ou alimento arrecadado será destinado para a ONG @jpgeladeirasolidaria na campanha de 2026.'}
              </span>
            </div>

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
                disabled={!selectedDonationType || registering}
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
