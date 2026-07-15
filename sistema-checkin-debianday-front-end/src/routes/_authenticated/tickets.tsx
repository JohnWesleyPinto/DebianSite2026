import { createFileRoute } from '@tanstack/react-router'
import {
  useTicketsQuery,
  useDownloadTicketPdf,
  useDownloadTicketQrCode,
  useOrderShirtMutation,
} from '../../features/tickets/hooks/useTickets'
import {
  useEventsQuery,
  useRegisterToEventMutation,
} from '../../features/events/hooks/useEvents'
import { useAuth } from '../../features/auth/context/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { FileText, AlertTriangle, Calendar, MapPin, QrCode, Sparkles, Loader2, X, Wheat } from 'lucide-react'
import { useState, useEffect } from 'react'
import { fetchBlob } from '../../lib/api'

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

  const [pdfPendingId, setPdfPendingId] = useState<number | null>(null)
  const [qrPendingId, setQrPendingId] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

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
  const [shirtStep, setShirtStep] = useState<'details' | 'payment'>('details')
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)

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
                      <span className="block font-bold text-foreground">{ticket.participant.escolaridade || (language === 'en-US' ? 'Not informed' : 'Não informado')}</span>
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
                      <button
                        onClick={async () => {
                          try {
                            const blob = await fetchBlob(`/tickets/${ticket.id}/receipt`)
                            const url = URL.createObjectURL(blob)
                            window.open(url, '_blank')
                          } catch (err) {
                            alert('Erro ao carregar o comprovante.')
                          }
                        }}
                        className="text-[11px] font-bold text-emerald-700 hover:underline mt-1.5 block cursor-pointer"
                      >
                        {t('tickets.shirtVerComprovante')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-secondary/35 border border-border rounded-2xl flex flex-col sm:flex-row items-center gap-4 shadow-sm text-left">
                    <img
                      src="/shirt-mockup.webp"
                      alt="Camisa Oficial Debian Day PB 2026"
                      className="size-16 rounded-xl object-cover cursor-pointer hover:scale-105 transition-all border border-border shrink-0 bg-white"
                      onClick={() => {
                        setShirtModalTicketId(ticket.id)
                        setShirtModalOpen(true)
                        setShirtStep('details')
                        setSelectedSize('')
                        setReceiptFile(null)
                        setReceiptPreview(null)
                      }}
                    />
                    <div className="flex-1 text-center sm:text-left space-y-1">
                      <span className="font-bold text-xs text-foreground block">{t('tickets.shirtAdquirirTitle')}</span>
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

            {shirtStep === 'details' ? (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="font-bold text-lg text-foreground">Camisa Oficial Debian Day PB 2026</h3>
                  <p className="text-xs text-muted-foreground mt-1">Selecione seu tamanho ideal consultando a tabela de medidas abaixo</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-[10px] font-black text-muted-foreground tracking-wider uppercase">Visual da Camisa</span>
                    <img
                      src="/shirt-mockup.webp"
                      alt="Mockup Camisa"
                      className="max-h-[35vh] w-auto object-contain rounded-2xl border border-border bg-white p-2"
                    />
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-[10px] font-black text-muted-foreground tracking-wider uppercase">Tabela de Medidas</span>
                    <img
                      src="/medidas-camisas.png"
                      alt="Tabela de Medidas"
                      className="max-h-[35vh] w-auto object-contain rounded-2xl border border-border bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground block text-center">Escolha seu tamanho:</label>
                  <div className="flex justify-center gap-2.5 flex-wrap">
                    {['P', 'M', 'G', 'GG', 'XGG', 'XXGG'].map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 text-sm font-bold rounded-xl border transition-all cursor-pointer ${
                          selectedSize === size
                            ? 'bg-primary border-primary text-primary-foreground shadow-md'
                            : 'bg-background border-border text-foreground hover:border-primary/50'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShirtStep('payment')}
                  disabled={!selectedSize}
                  className="w-full py-3 bg-primary hover:bg-primary/95 text-primary-foreground font-bold rounded-xl transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-center mt-2 shadow-md"
                >
                  Avançar para o Pagamento (Tamanho: {selectedSize || 'Nenhum'})
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="font-bold text-lg text-foreground">Pagamento via PIX</h3>
                  <p className="text-xs text-muted-foreground mt-1">Efetue o pagamento de R$ 40,00 e envie o comprovante</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center border border-border p-6 rounded-2xl bg-secondary/15">
                  <div className="flex flex-col items-center gap-3">
                    <span className="text-xs font-semibold text-muted-foreground">QR Code PIX</span>
                    {/* Simulated Pix QR Code Box */}
                    <div className="w-40 h-40 bg-white border border-border rounded-2xl p-2 flex items-center justify-center relative group">
                      <QrCode className="w-32 h-32 text-slate-800" />
                      <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[0.5px] rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-muted-foreground tracking-wider uppercase block">Chave PIX (E-mail)</span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          readOnly
                          value="debiandaypb@ufpb.br"
                          className="flex-1 bg-background border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground focus:outline-none"
                        />
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText('debiandaypb@ufpb.br')
                            alert('Chave PIX copiada!')
                          }}
                          className="px-3 py-2 bg-secondary border border-border text-foreground hover:bg-muted text-xs font-bold rounded-xl transition cursor-pointer"
                        >
                          Copiar
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-muted-foreground tracking-wider uppercase block">Valor</span>
                      <p className="text-xl font-mono font-bold text-foreground">R$ 40,00</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest block">Anexar Comprovante de Pagamento</label>
                  <div className="border-2 border-dashed border-border rounded-2xl p-6 text-center hover:border-primary/50 transition relative">
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          setReceiptFile(file)
                          if (file.type.startsWith('image/')) {
                            setReceiptPreview(URL.createObjectURL(file))
                          } else {
                            setReceiptPreview(null)
                          }
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    {receiptFile ? (
                      <div className="space-y-3 relative z-20">
                        {receiptPreview && (
                          <img
                            src={receiptPreview}
                            alt="Preview do comprovante"
                            className="max-h-24 mx-auto rounded-lg object-contain border border-border"
                          />
                        )}
                        <p className="text-xs font-semibold text-foreground truncate max-w-xs mx-auto">
                          {receiptFile.name}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setReceiptFile(null)
                            setReceiptPreview(null)
                          }}
                          className="text-xs font-bold text-primary hover:underline"
                        >
                          Remover arquivo
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2 text-muted-foreground">
                        <FileText className="w-8 h-8 mx-auto opacity-50" />
                        <p className="text-xs font-semibold">Clique ou arraste o comprovante aqui</p>
                        <p className="text-[10px] opacity-75">Formatos suportados: PNG, JPG, PDF (Max. 5MB)</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setShirtStep('details')}
                    className="flex-1 py-3 bg-secondary border border-border text-foreground hover:bg-muted font-bold rounded-xl transition cursor-pointer text-center"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={() => {
                      if (shirtModalTicketId && selectedSize && receiptFile) {
                        orderShirt(
                          { id: shirtModalTicketId, shirtSize: selectedSize, receiptFile },
                          {
                            onSuccess: () => {
                              setShirtModalOpen(false)
                              alert('Comprovante enviado com sucesso! Sua tag de camisa aparecerá no ingresso após a confirmação.')
                            },
                            onError: (err: any) => {
                              alert('Erro ao enviar comprovante: ' + (err.response?.data?.error || err.message))
                            },
                          }
                        )
                      }
                    }}
                    disabled={!receiptFile || orderingShirt}
                    className="flex-1 py-3 bg-primary hover:bg-primary/95 disabled:bg-primary/50 text-primary-foreground font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                  >
                    {orderingShirt && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Confirmar Pagamento</span>
                  </button>
                </div>
              </div>
            )}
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
    </div>
  )
}
