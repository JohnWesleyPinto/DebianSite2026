import { createFileRoute } from '@tanstack/react-router'
import {
  useTicketsQuery,
  useDownloadTicketPdf,
  useDownloadTicketQrCode,
} from '../../features/tickets/hooks/useTickets'
import {
  useEventsQuery,
  useRegisterToEventMutation,
} from '../../features/events/hooks/useEvents'
import { useAuth } from '../../features/auth/context/AuthContext'
import { FileText, AlertTriangle, Calendar, MapPin, QrCode, Sparkles, Loader2 } from 'lucide-react'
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
      <div className="w-24 h-24 flex items-center justify-center bg-muted border border-border rounded-2xl">
        <Loader2 className="w-5 h-5 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !imgUrl) {
    return (
      <div className="w-24 h-24 flex items-center justify-center bg-muted border border-border rounded-2xl text-muted-foreground">
        <QrCode className="w-6 h-6" />
      </div>
    )
  }

  return (
    <img
      src={imgUrl}
      alt="QR Code do Ingresso"
      className="w-24 h-24 rounded-2xl border border-border bg-white p-1"
    />
  )
}

export const Route = createFileRoute('/_authenticated/tickets')({
  component: TicketsPage,
})

function TicketsPage() {
  const { user } = useAuth()
  const { data: tickets, isLoading: ticketsLoading, error: ticketsError } = useTicketsQuery()
  const { data: events, isLoading: eventsLoading } = useEventsQuery()

  const { mutate: downloadPdf } = useDownloadTicketPdf()
  const { mutate: downloadQr } = useDownloadTicketQrCode()
  const { mutate: registerToEvent, isPending: registering } = useRegisterToEventMutation()

  const [pdfPendingId, setPdfPendingId] = useState<number | null>(null)
  const [qrPendingId, setQrPendingId] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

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
    setErrorMsg(null)
    registerToEvent(eventId, {
      onError: (err: any) => {
        const message = err.response?.data?.error || err.message || 'Falha ao realizar inscrição'
        setErrorMsg(message)
      }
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
        <h1 className="text-3xl font-black tracking-tight text-foreground">Meus Ingressos</h1>
        <p className="text-muted-foreground text-sm mt-1">Gerencie suas credenciais de participação nos eventos</p>
      </div>

      {myTickets.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {myTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="relative bg-card border border-border rounded-3xl overflow-hidden hover:border-primary/20 transition-all duration-300 group shadow-md"
            >
              <div className="h-1.5 w-full bg-primary" />

              <div className="p-8 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-black text-muted-foreground tracking-widest uppercase">CATEGORIA</span>
                    <h3 className="text-xl font-bold text-foreground mt-0.5">{ticket.ticketCategory.name}</h3>
                  </div>
                  {getStatusBadge(ticket.status)}
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                  <div className="space-y-3 font-medium text-foreground/80 text-sm">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-primary shrink-0" />
                      <span>{formatEventDate(ticket.ticketCategory.event.startDateTime, ticket.ticketCategory.event.endDateTime)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-primary shrink-0" />
                      <span>{ticket.ticketCategory.event.location}</span>
                    </div>
                  </div>

                  {ticket.status !== 'CANCELLED' && (
                    <div className="shrink-0 flex justify-center w-full sm:w-auto">
                      <TicketQrImage ticketId={ticket.id} />
                    </div>
                  )}
                </div>

                {/* Dados do Participante */}
                <div className="pt-6 border-t border-border space-y-3">
                  <span className="text-[10px] font-black text-muted-foreground tracking-widest uppercase block">DADOS DO PARTICIPANTE</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-foreground/80 font-medium">
                    <div className="flex justify-between py-1 border-b border-border/50 sm:border-none">
                      <span className="text-muted-foreground">Nome:</span>
                      <span className="font-bold text-foreground text-right">{ticket.participant.name}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/50 sm:border-none">
                      <span className="text-muted-foreground">Email:</span>
                      <span className="font-bold text-foreground text-right">{ticket.participant.email}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/50 sm:border-none">
                      <span className="text-muted-foreground">CPF:</span>
                      <span className="font-bold text-foreground text-right">{ticket.participant.cpf || 'Não informado'}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-muted-foreground">Telefone:</span>
                      <span className="font-bold text-foreground text-right">{ticket.participant.telefone || ticket.participant.contato || 'Não informado'}</span>
                    </div>
                  </div>
                </div>

                {/* Banner Lembrete Alimento Solidário */}
                <div className="p-4 bg-amber-50 border border-amber-200/60 rounded-2xl flex flex-col items-center gap-1.5 shadow-sm text-center">
                  <span className="text-amber-850 font-bold text-xs flex items-center gap-1.5 justify-center">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" /> Ingresso Solidário
                  </span>
                  <p className="text-amber-800 text-xs leading-relaxed max-w-md">
                    Lembrete: Para liberar seu acesso no credenciamento, <strong>é necessário doar 1kg de alimento não perecível</strong>.
                  </p>
                </div>

                <div className="pt-6 border-t border-border flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black text-muted-foreground tracking-widest uppercase">CÓDIGO DO INGRESSO</span>
                    <p className="text-sm font-mono text-foreground/80 font-bold tracking-wider">{ticket.ticketCode}</p>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => handleDownloadPdf(ticket.id)}
                      disabled={pdfPendingId !== null}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary hover:bg-primary/10 hover:text-primary active:bg-primary/25 border border-border text-secondary-foreground text-sm font-semibold rounded-xl transition cursor-pointer disabled:opacity-50"
                    >
                      {pdfPendingId === ticket.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <FileText className="w-4 h-4" />
                      )}
                      <span>PDF</span>
                    </button>

                    <button
                      onClick={() => handleDownloadQr(ticket.id)}
                      disabled={qrPendingId !== null}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary hover:bg-primary/10 hover:text-primary active:bg-primary/25 border border-border text-secondary-foreground text-sm font-semibold rounded-xl transition cursor-pointer disabled:opacity-50"
                    >
                      {qrPendingId === ticket.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <QrCode className="w-4 h-4" />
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
            <h2 className="text-xl font-bold text-foreground">Nenhum ingresso encontrado</h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Você ainda não está inscrito em nenhum evento. Veja os eventos com inscrições abertas abaixo e garanta sua vaga!
            </p>
          </div>

          {errorMsg && (
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-primary text-sm text-left max-w-md mx-auto flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-primary" />
              <div>
                <span className="font-semibold">Erro ao inscrever-se:</span> {errorMsg}
              </div>
            </div>
          )}

          {events && events.length > 0 ? (
            <div className="pt-6 border-t border-border space-y-6 text-left">
              <h3 className="text-sm font-black tracking-widest text-muted-foreground uppercase">EVENTOS DISPONÍVEIS</h3>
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
                          <span>Inscrevendo...</span>
                        </>
                      ) : (
                        <span>Inscrever-se</span>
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
    </div>
  )
}
