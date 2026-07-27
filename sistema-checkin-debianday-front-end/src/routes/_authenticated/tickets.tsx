import { createFileRoute } from '@tanstack/react-router'
import {
  useTicketsQuery,
  useDownloadTicketPdf,
  useDownloadTicketQrCode,
  useOrderShirtMutation,
  useUnsubscribeFromEventMutation,
} from '../../features/tickets/hooks/useTickets'
import {
  useEventsQuery,
  useRegisterToEventMutation,
} from '../../features/events/hooks/useEvents'
import { useAuth } from '../../features/auth/context/AuthContext'
import { educationLabel } from '../../features/auth/education'
import { useLanguage } from '@/contexts/LanguageContext'
import { FileText, AlertTriangle, Calendar, MapPin, QrCode, Sparkles, Loader2, X, Wheat } from 'lucide-react'
import { useState, useEffect } from 'react'
import { fetchBlob } from '../../lib/api'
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

function TicketQrImage({ ticketId }: { ticketId: number }) {
  const [imgUrl, setImgUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    let objectUrl: string | null = null

    async function loadQrCode() {
      try {
        setLoading(true)
        setError(false)
        const blob = await fetchBlob(`/tickets/${ticketId}/qrcode`)
        if (active) {
          objectUrl = URL.createObjectURL(blob)
          setImgUrl(objectUrl)
          setLoading(false)
        }
      } catch (err) {
        console.error('Error fetching QR code image:', err)
        if (active) {
          setError(true)
          setLoading(false)
        }
      }
    }

    loadQrCode()

    return () => {
      active = false
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [ticketId])

  if (loading) {
    return (
      <div className="size-32 flex items-center justify-center bg-white border border-border rounded-2xl shadow-sm">
        <Loader2 className="size-5 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !imgUrl) {
    return (
      <div className="size-32 flex items-center justify-center bg-white border border-border rounded-2xl text-muted-foreground shadow-sm">
        <QrCode className="size-7" />
      </div>
    )
  }

  return (
    <img
      src={imgUrl}
      alt="QR Code do Ingresso"
      className="size-32 rounded-2xl border border-border bg-white p-2 shadow-sm"
    />
  )
}

const formatPhoneNumber = (value: string): string => {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 0) return ''
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`
}

export const Route = createFileRoute('/_authenticated/tickets')({
  component: TicketsPage,
})

function TicketsPage() {
  const { user } = useAuth()
  const { data: tickets, isLoading: ticketsLoading, error: ticketsError } = useTicketsQuery()
  const { data: events, isLoading: eventsLoading } = useEventsQuery()
  const { t, language } = useLanguage()

  const { mutate: downloadPdf } = useDownloadTicketPdf()
  const { mutate: downloadQr } = useDownloadTicketQrCode()
  const { mutate: registerToEvent, isPending: registering } = useRegisterToEventMutation()

  const { mutate: orderShirt, isPending: orderingShirt } = useOrderShirtMutation()
  const { mutate: unsubscribeFromEvent, isPending: unsubscribing } = useUnsubscribeFromEventMutation()

  const [pdfPendingId, setPdfPendingId] = useState<number | null>(null)
  const [qrPendingId, setQrPendingId] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [unsubscribePendingTicketId, setUnsubscribePendingTicketId] = useState<number | null>(null)

  // Donation Modal States
  const [donationModalOpen, setDonationModalOpen] = useState(false)
  const [pendingEventId, setPendingEventId] = useState<number | null>(null)
  const [termsAccepted, setTermsAccepted] = useState(false)

  // Custom Registration Fields
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [professionalStatus, setProfessionalStatus] = useState('')
  const [company, setCompany] = useState('')
  const [sigEventosChecked, setSigEventosChecked] = useState(false)
  const [modalFormError, setModalFormError] = useState<string | null>(null)

  // Shirt Modal States
  const [shirtModalOpen, setShirtModalOpen] = useState(false)
  const [shirtModalTicketId, setShirtModalTicketId] = useState<number | null>(null)
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [previewImage, setPreviewImage] = useState<{ src: string; alt: string } | null>(null)

  const handleDownloadPdf = (ticketId: number) => {
    setPdfPendingId(ticketId)
    downloadPdf(ticketId, {
      onSettled: () => setPdfPendingId(null)
    })
  }

  const handleDownloadQr = (ticketId: number) => {
    setQrPendingId(ticketId)
    downloadQr(ticketId, {
      onSettled: () => setQrPendingId(null)
    })
  }

  const handleRegister = (eventId: number) => {
    // Mostra o modal de doação antes de confirmar a inscrição
    setPendingEventId(eventId)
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
          setDonationModalOpen(false)
          setPendingEventId(null)
        },
        onError: (err: any) => {
          const message = err.response?.data?.error || err.message || 'Falha ao realizar inscrição'
          setErrorMsg(message)
          setDonationModalOpen(false)
        },
      }
    )
  }

  const handleUnsubscribeFromEvent = (ticketId: number) => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setUnsubscribePendingTicketId(ticketId)

    unsubscribeFromEvent(ticketId, {
      onSuccess: () => {
        setSuccessMsg('Inscrição removida do evento.')
        setTimeout(() => setSuccessMsg(null), 5000)
      },
      onError: (err: any) => {
        const message = err.response?.data?.error || err.message || 'Falha ao remover inscrição'
        setErrorMsg(message)
      },
      onSettled: () => setUnsubscribePendingTicketId(null),
    })
  }

  if (ticketsLoading || eventsLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Carregando ingressos...</p>
        </div>
      </div>
    )
  }

  if (ticketsError) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-primary/10 border border-primary/20 rounded-2xl text-center space-y-4">
        <AlertTriangle className="w-12 h-12 mx-auto text-primary" />
        <h3 className="text-lg font-bold text-foreground font-mono">Erro ao carregar ingressos</h3>
        <p className="text-muted-foreground text-sm">Não foi possível carregar os dados de ingressos. Por favor, tente novamente.</p>
      </div>
    )
  }

  const myTickets = tickets?.filter(t => t.participant.id === user?.id) || []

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ISSUED':
        return <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold tracking-wider">ATIVO</span>
      case 'USED':
        return <span className="bg-purple-100 text-purple-800 border border-purple-200 px-3 py-1 rounded-full text-xs font-bold tracking-wider">CREDENCIADO</span>
      case 'USED_OUT':
        return <span className="bg-blue-100 text-blue-800 border border-blue-200 px-3 py-1 rounded-full text-xs font-bold tracking-wider">SAÍDA REGISTRADA</span>
      case 'CANCELLED':
        return <span className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-full text-xs font-bold tracking-wider">CANCELADO</span>
      default:
        return <span className="bg-muted text-muted-foreground border border-border px-3 py-1 rounded-full text-xs font-bold tracking-wider">{status}</span>
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-foreground">{t('tickets.title')}</h1>
        <p className="text-muted-foreground text-sm mt-1">{t('tickets.subtitle')}</p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-primary text-sm max-w-2xl flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-primary" />
          <div>
            <span className="font-semibold">Erro:</span> {errorMsg}
          </div>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-950/30 border border-emerald-900/50 rounded-xl text-emerald-400 text-sm max-w-2xl">
          {successMsg}
        </div>
      )}

      {myTickets.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {myTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="relative bg-card border border-border rounded-3xl overflow-hidden shadow-lg shadow-black/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-xl"
            >
              <div className="absolute left-0 top-0 h-full w-2 bg-primary" />
              <div className="absolute -right-4 top-28 size-8 rounded-full border border-border bg-background" />
              <div className="absolute -right-4 bottom-28 size-8 rounded-full border border-border bg-background" />

              <div className="p-6 pl-8 md:p-8 md:pl-10 space-y-6">
                <div className="flex justify-between items-start flex-wrap gap-4">
                  <div className="min-w-0">
                    <span className="text-[10px] font-black text-primary tracking-widest uppercase">Debian Day PB 2026</span>
                    <h3 className="text-2xl font-black text-foreground mt-1 leading-tight">{ticket.ticketCategory.name}</h3>
                    <span className="mt-1 block text-[10px] font-black text-muted-foreground tracking-widest uppercase">{t('tickets.category')}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 items-center justify-end">
                    {getStatusBadge(ticket.status)}
                    {ticket.participant.sigaa && (
                      <span className="bg-indigo-100 text-indigo-800 border border-indigo-200 px-3 py-1 rounded-full text-xs font-bold tracking-wider">
                        SIGAA
                      </span>
                    )}
                    {ticket.wantsShirt && (
                      <span className="bg-blue-100 text-blue-800 border border-blue-200 px-3 py-1 rounded-full text-xs font-bold tracking-wider">
                        CAMISA: {ticket.shirtSize}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_160px] md:items-center rounded-2xl border border-dashed border-border bg-secondary/30 p-4">
                  <div className="flex flex-col gap-3 font-medium text-foreground/80 text-sm">
                    <div className="flex items-center gap-3">
                      <Calendar className="size-5 text-primary shrink-0" />
                      <span>{formatEventDate(ticket.ticketCategory.event.startDateTime, ticket.ticketCategory.event.endDateTime)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="size-5 text-primary shrink-0" />
                      <span>{ticket.ticketCategory.event.location}</span>
                    </div>
                  </div>

                  {ticket.status !== 'CANCELLED' && (
                    <div className="shrink-0 flex justify-center rounded-2xl bg-white p-3 shadow-sm">
                      <TicketQrImage ticketId={ticket.id} />
                    </div>
                  )}
                </div>

                {/* Dados do Participante */}
                <div className="pt-6 border-t border-border space-y-3">
                  <span className="text-[10px] font-black text-muted-foreground tracking-widest uppercase block">{language === 'en-US' ? 'ATTENDEE DETAILS' : 'DADOS DO PARTICIPANTE'}</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-foreground/80 font-medium">
                    <div className="min-w-0 rounded-xl bg-secondary/35 p-3">
                      <span className="text-muted-foreground">{language === 'en-US' ? 'Name:' : 'Nome:'}</span>
                      <span className="block font-bold text-foreground truncate">{ticket.participant.name}</span>
                    </div>
                    <div className="min-w-0 rounded-xl bg-secondary/35 p-3">
                      <span className="text-muted-foreground">Email:</span>
                      <span className="block font-bold text-foreground truncate">{ticket.participant.email || (language === 'en-US' ? 'Not informed' : 'Não informado')}</span>
                    </div>
                    <div className="rounded-xl bg-secondary/35 p-3">
                      <span className="text-muted-foreground">CPF:</span>
                      <span className="block font-bold text-foreground">{ticket.participant.cpf || (language === 'en-US' ? 'Not informed' : 'Não informado')}</span>
                    </div>
                    <div className="rounded-xl bg-secondary/35 p-3">
                      <span className="text-muted-foreground">{language === 'en-US' ? 'Phone:' : 'Telefone:'}</span>
                      <span className="block font-bold text-foreground">{ticket.participant.telefone || (language === 'en-US' ? 'Not informed' : 'Não informado')}</span>
                    </div>
                    <div className="min-w-0 rounded-xl bg-secondary/35 p-3">
                      <span className="text-muted-foreground">{t('tickets.emergencyContact')}</span>
                      <span className="block font-bold text-foreground truncate">{ticket.participant.contato || (language === 'en-US' ? 'Not informed' : 'Não informado')}</span>
                    </div>
                    <div className="rounded-xl bg-secondary/35 p-3">
                      <span className="text-muted-foreground">{t('tickets.city')}</span>
                      <span className="block font-bold text-foreground">{ticket.participant.cidade || (language === 'en-US' ? 'Not informed' : 'Não informado')}</span>
                    </div>
                    <div className="rounded-xl bg-secondary/35 p-3">
                      <span className="text-muted-foreground">{t('tickets.age')}</span>
                      <span className="block font-bold text-foreground">{ticket.participant.idade ? `${ticket.participant.idade} ${language === 'en-US' ? 'years' : 'anos'}` : (language === 'en-US' ? 'Not informed' : 'Não informado')}</span>
                    </div>
                    <div className="rounded-xl bg-secondary/35 p-3">
                      <span className="text-muted-foreground">{t('tickets.education')}</span>
                      <span className="block font-bold text-foreground">{educationLabel(ticket.participant.escolaridade) || (language === 'en-US' ? 'Not informed' : 'Não informado')}</span>
                    </div>
                    <div className="rounded-xl bg-secondary/35 p-3 sm:col-span-2">
                      <span className="text-muted-foreground">{t('tickets.college')}</span>
                      <span className="block font-bold text-foreground">{ticket.participant.college || (language === 'en-US' ? 'Not informed' : 'Não informado')}</span>
                    </div>
                  </div>
                </div>

                {/* Banner Lembrete Alimento Solidário */}
                <div className="p-4 bg-amber-50 border border-amber-200/60 rounded-2xl flex items-start gap-3 shadow-sm">
                  <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-amber-900 font-bold text-xs block">{t('tickets.solidaryBannerTitle')}</span>
                    <p className="text-amber-800 text-xs leading-relaxed">
                      {t('tickets.solidaryBannerDesc')}
                    </p>
                  </div>
                </div>

                {/* Seção Adquirir Camisa Oficial */}
                {ticket.wantsShirt ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200/50 rounded-2xl flex flex-col sm:flex-row items-center gap-4 shadow-sm text-left">
                    <img
                      src="/shirt-mockup.webp"
                      alt="Camisa Oficial"
                      className="size-16 rounded-xl object-cover border border-border shrink-0 bg-white"
                    />
                    <div className="flex-1 space-y-1">
                      <span className="font-bold text-xs text-emerald-800 block">{t('tickets.shirtAcquired')}</span>
                      <p className="text-emerald-700 text-[11px] leading-normal">
                        {t('tickets.shirtTamanho')} <strong>{ticket.shirtSize}</strong>. {t('tickets.shirtRetire')}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => {
                      setShirtModalTicketId(ticket.id)
                      setShirtModalOpen(true)
                      setSelectedSize('')
                      setSelectedColor('')
                    }}
                    className="p-4 bg-secondary/35 hover:bg-secondary/60 border border-border hover:border-primary/40 rounded-2xl flex flex-col sm:flex-row items-center gap-4 shadow-sm text-left cursor-pointer transition-all duration-200 group"
                  >
                    <img
                      src="/shirt-mockup.webp"
                      alt="Camisa Oficial Debian Day PB 2026"
                      className="size-16 rounded-xl object-cover group-hover:scale-105 transition-all border border-border shrink-0 bg-white"
                    />
                    <div className="flex-1 text-center sm:text-left space-y-1">
                      <span className="font-bold text-xs text-foreground group-hover:text-primary transition-colors block">
                        {t('tickets.shirtAdquirirTitle')}
                      </span>
                      <p className="text-muted-foreground text-[11px] leading-normal">
                        {t('tickets.shirtAdquirirDesc')}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-6 border-t border-dashed border-border flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="min-w-0">
                    <span className="text-[10px] font-black text-muted-foreground tracking-widest uppercase">CÓDIGO DO INGRESSO</span>
                    <p className="truncate text-sm font-mono text-foreground/80 font-bold tracking-wider">{ticket.ticketCode}</p>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto">
                    {ticket.status === 'ISSUED' && (
                      <AlertDialog>
                        <AlertDialogTrigger
                          disabled={unsubscribing}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-background hover:bg-destructive/10 hover:text-destructive active:bg-destructive/15 border border-border hover:border-destructive/25 text-secondary-foreground text-sm font-semibold rounded-xl transition cursor-pointer disabled:opacity-50"
                        >
                          {unsubscribePendingTicketId === ticket.id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <X className="size-4" />
                          )}
                          <span>Desinscrever-se</span>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover inscrição?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Você deixará de participar do evento "{ticket.ticketCategory.event.title}". As inscrições em atividades deste evento também serão removidas.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Voltar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleUnsubscribeFromEvent(ticket.id)}
                              disabled={unsubscribing}
                            >
                              Confirmar remoção
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}

                    <button
                      onClick={() => handleDownloadPdf(ticket.id)}
                      disabled={pdfPendingId !== null}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-background hover:bg-primary/10 hover:text-primary active:bg-primary/25 border border-border text-secondary-foreground text-sm font-semibold rounded-xl transition cursor-pointer disabled:opacity-50"
                    >
                      {pdfPendingId === ticket.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <FileText className="size-4" />
                      )}
                      <span>PDF</span>
                    </button>

                    <button
                      onClick={() => handleDownloadQr(ticket.id)}
                      disabled={qrPendingId !== null}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/95 active:bg-primary/90 border border-primary text-primary-foreground text-sm font-semibold rounded-xl transition cursor-pointer disabled:opacity-50"
                    >
                      {qrPendingId === ticket.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <QrCode className="size-4" />
                      )}
                      <span>QR Code</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="max-w-2xl bg-card border border-border rounded-3xl p-10 text-center space-y-6">
          <div className="inline-flex p-4 bg-primary/10 border border-primary/20 text-primary rounded-2xl">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-foreground">{t('tickets.emptyTickets')}</h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              {t('tickets.emptyTicketsDesc')}
            </p>
          </div>

          {errorMsg && (
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-primary text-sm text-left max-w-md mx-auto flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-primary" />
              <div>
                <span className="font-semibold">Error:</span> {errorMsg}
              </div>
            </div>
          )}

          {events && events.length > 0 ? (
            <div className="pt-6 border-t border-border space-y-6 text-left">
              <h3 className="text-sm font-black tracking-widest text-muted-foreground uppercase">{t('tickets.availableEvents')}</h3>
              <div className="space-y-4">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="p-6 bg-card border border-border hover:border-primary/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition"
                  >
                    <div className="space-y-2">
                      <h4 className="text-lg font-bold text-foreground">{event.title}</h4>
                      <p className="text-muted-foreground text-xs line-clamp-2">{event.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs font-semibold text-muted-foreground">
                        <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-primary" /> {formatEventDate(event.startDateTime, event.endDateTime)}</span>
                        <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-primary" /> {event.location}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRegister(event.id)}
                      disabled={registering}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-primary/95 text-primary-foreground font-bold text-sm rounded-xl transition-all shadow-md hover:shadow-primary/10 cursor-pointer disabled:opacity-50"
                    >
                      {registering ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{t('tickets.btnRegistering')}</span>
                        </>
                      ) : (
                        <span>{t('tickets.btnRegister')}</span>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm italic">Não há eventos com inscrições abertas no momento.</p>
          )}
        </div>
      )}

      {shirtModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShirtModalOpen(false)}>
          <div className="relative max-w-2xl w-full bg-card border border-border rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col gap-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShirtModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-6">
              <div className="text-center">
                <h3 className="font-bold text-lg text-foreground">Camisa Oficial Debian Day PB 2026</h3>
                <p className="text-xs text-muted-foreground mt-1">Informe seu tamanho apenas para demonstrar interesse. Nenhum pagamento será solicitado agora.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {/* Visual da Camisa */}
                <div className="flex flex-col items-center justify-between gap-2 p-3 rounded-2xl border border-border bg-secondary/10">
                  <span className="text-[10px] font-black text-muted-foreground tracking-wider uppercase text-center">Visual da Camisa</span>
                  <div
                    className="w-full h-36 flex items-center justify-center bg-white rounded-xl border border-border overflow-hidden cursor-pointer hover:scale-[1.02] transition-all p-1 shadow-sm"
                    onClick={() => setPreviewImage({ src: '/shirt-mockup.webp', alt: 'Visual da Camisa' })}
                  >
                    <img
                      src="/shirt-mockup.webp"
                      alt="Visual da Camisa"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <span className="text-[9px] text-amber-600 font-semibold text-center italic bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-lg w-full">
                    ⚠️ Em breve design oficial
                  </span>
                </div>

                {/* Amostras de Cores */}
                <div className="flex flex-col items-center justify-between gap-2 p-3 rounded-2xl border border-border bg-secondary/10">
                  <span className="text-[10px] font-black text-muted-foreground tracking-wider uppercase text-center">Amostras de Cores</span>
                  <div
                    className="w-full h-36 flex items-center justify-center bg-white rounded-xl border border-border overflow-hidden cursor-pointer hover:scale-[1.02] transition-all p-1 shadow-sm"
                    onClick={() => setPreviewImage({ src: '/amostras-cores-camisas.jpg', alt: 'Amostras de Cores Reais' })}
                  >
                    <img
                      src="/amostras-cores-camisas.jpg"
                      alt="Amostras de Cores Reais"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <span className="text-[9px] text-muted-foreground text-center italic w-full">
                    Amostras dos tecidos reais
                  </span>
                </div>

                {/* Tabela de Medidas */}
                <div className="flex flex-col items-center justify-between gap-2 p-3 rounded-2xl border border-border bg-secondary/10">
                  <span className="text-[10px] font-black text-muted-foreground tracking-wider uppercase text-center">Tabela de Medidas</span>
                  <div
                    className="w-full h-36 flex items-center justify-center bg-white rounded-xl border border-border overflow-hidden cursor-pointer hover:scale-[1.02] transition-all p-1 shadow-sm"
                    onClick={() => setPreviewImage({ src: '/medidas-camisas.png', alt: 'Tabela de Medidas' })}
                  >
                    <img
                      src="/medidas-camisas.png"
                      alt="Tabela de Medidas"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <span className="text-[9px] text-muted-foreground text-center italic w-full">
                    Guia oficial de tamanhos
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-semibold text-foreground block text-center">1. Escolha a cor da camisa:</label>
                <div className="space-y-3 max-h-52 overflow-y-auto pr-1 border border-border/50 rounded-2xl p-3 bg-secondary/10">
                  {[
                    { category: 'Brancos', colors: [{ name: 'Branco Puro', hex: '#FFFFFF', border: true }] },
                    { category: 'Amarelos', colors: [{ name: 'Amarelo Ouro / Mostarda', hex: '#F5C01E' }, { name: 'Amarelo Claro', hex: '#F3E06E' }] },
                    { category: 'Laranjas', colors: [{ name: 'Laranja Vibrante', hex: '#FF5C28' }, { name: 'Coral / Coral Vivo', hex: '#F87153' }] },
                    { category: 'Vermelhos', colors: [{ name: 'Vermelho Vivo', hex: '#D71921' }, { name: 'Vinho / Bordô', hex: '#60142A' }] },
                    { category: 'Roxos', colors: [{ name: 'Roxo / Violeta', hex: '#4C1B5A' }, { name: 'Magenta / Cereja', hex: '#8E1B4F' }] },
                    { category: 'Azuis', colors: [{ name: 'Azul Turquesa / Piscina', hex: '#009CB4' }, { name: 'Azul Royal / Bic', hex: '#0A43A8' }, { name: 'Azul Marinho', hex: '#18243B' }] },
                    { category: 'Verdes', colors: [{ name: 'Verde Bandeira', hex: '#00823B' }, { name: 'Verde Militar / Oliva', hex: '#3E4D34' }] },
                    { category: 'Neutros', colors: [{ name: 'Bege / Caqui', hex: '#BA9F81' }, { name: 'Cinza Chumbo', hex: '#40464D' }] },
                  ].map((group) => (
                    <div key={group.category} className="space-y-1.5">
                      <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">{group.category}</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {group.colors.map((c) => (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => setSelectedColor(c.name)}
                            className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                              selectedColor === c.name
                                ? 'bg-primary/10 border-primary text-foreground shadow-sm'
                                : 'bg-background border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                            }`}
                          >
                            <span
                              className={`size-5 rounded-full shrink-0 shadow-inner ${c.border ? 'border border-gray-300' : ''}`}
                              style={{ backgroundColor: c.hex }}
                            />
                            <span className="truncate">{c.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground block text-center">2. Escolha o tamanho (Básica Adulto):</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { size: 'PP', dims: '44 x 58 cm' },
                    { size: 'P', dims: '47 x 65 cm' },
                    { size: 'M', dims: '50 x 65 cm' },
                    { size: 'G', dims: '56 x 70 cm' },
                    { size: 'GG', dims: '58 x 76 cm' },
                    { size: 'XG', dims: '61 x 79 cm' },
                  ].map((item) => (
                    <button
                      key={item.size}
                      type="button"
                      onClick={() => setSelectedSize(item.size)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all cursor-pointer ${
                        selectedSize === item.size
                          ? 'bg-primary border-primary text-primary-foreground shadow-md'
                          : 'bg-background border-border text-foreground hover:border-primary/50'
                      }`}
                    >
                      <span className="font-extrabold text-sm">{item.size}</span>
                      <span className={`text-[10px] ${selectedSize === item.size ? 'text-primary-foreground/90' : 'text-muted-foreground'}`}>
                        {item.dims}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground text-center italic mt-1">
                  OBS: Por ser malha, considerar margem de variação de até 5 cm.
                </p>
              </div>

              <button
                onClick={() => {
                  if (shirtModalTicketId && selectedSize && selectedColor) {
                    const shirtSelection = `${selectedSize} (${selectedColor})`
                    orderShirt(
                      { id: shirtModalTicketId, shirtSize: shirtSelection },
                      {
                        onSuccess: () => {
                          setShirtModalOpen(false)
                          alert('Interesse na camisa registrado com sucesso.')
                        },
                        onError: (err: any) => {
                          alert('Erro ao registrar interesse: ' + (err.response?.data?.error || err.message))
                        },
                      }
                    )
                  }
                }}
                disabled={!selectedSize || !selectedColor || orderingShirt}
                className="w-full py-3 bg-primary hover:bg-primary/95 text-primary-foreground font-bold rounded-xl transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 text-center mt-2 shadow-md text-sm"
              >
                {orderingShirt && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  Registrar interesse
                  {selectedSize && selectedColor ? ` (${selectedSize} - ${selectedColor})` : ''}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal de Doação — aparece ao inscrever-se em um evento */}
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

      {/* Modal de Zoom/Expansão de Imagem (Lightbox) */}
      {previewImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] flex flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-sm transition cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={previewImage.src}
              alt={previewImage.alt}
              className="max-h-[85vh] max-w-full object-contain rounded-2xl border border-white/20 shadow-2xl bg-white p-2"
            />
            <p className="text-white/80 text-xs font-semibold mt-3 text-center bg-black/40 px-4 py-1.5 rounded-full border border-white/10">
              {previewImage.alt}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
