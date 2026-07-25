import { createFileRoute, Link } from '@tanstack/react-router'
import {
  useActivitiesQuery,
  useRegistrationsQuery,
  useCreateRegistrationMutation,
  useDeleteRegistrationMutation,
} from '../../features/activities/hooks/useActivities'
import { useTicketsQuery } from '../../features/tickets/hooks/useTickets'
import { useAuth } from '../../features/auth/context/AuthContext'
import { MapPin, User, CheckCircle, Users, Loader2, AlertCircle, ArrowRight } from 'lucide-react'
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

export const Route = createFileRoute('/_authenticated/activities')({
  component: ActivitiesPage,
})

function ActivitiesPage() {
  const { user } = useAuth()
  const { data: activities, isLoading: activitiesLoading } = useActivitiesQuery()
  const { data: registrations, isLoading: registrationsLoading } = useRegistrationsQuery()
  const { data: tickets, isLoading: ticketsLoading } = useTicketsQuery()

  const { mutate: createRegistration } = useCreateRegistrationMutation()
  const { mutate: deleteRegistration } = useDeleteRegistrationMutation()

  const [actionPendingId, setActionPendingId] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  if (activitiesLoading || registrationsLoading || ticketsLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Carregando programação de atividades...</p>
        </div>
      </div>
    )
  }

  const myTickets = tickets?.filter(t =>
    t.participant.id === user?.id && !['CANCELLED', 'REFUNDED'].includes(t.status)
  ) || []
  const hasTicket = myTickets.length > 0
  const myTicket = myTickets[0]

  const myRegistrations = registrations?.filter(r => r.ticket.participant.id === user?.id) || []

  const getRegistrationCount = (activityId: number) => {
    return registrations?.filter(r => r.activity.id === activityId).length || 0
  }

  const getMyRegistrationForActivity = (activityId: number) => {
    return myRegistrations.find(r => r.activity.id === activityId)
  }

  const checkTimeOverlap = (
    act1: { startDateTime: string; endDateTime: string; type?: string },
    act2: { startDateTime: string; endDateTime: string; type?: string }
  ) => {
    // Apenas workshops simultâneos conflitam entre si
    if (act1.type !== 'WORKSHOP' || act2.type !== 'WORKSHOP') {
      return false
    }
    const s1 = new Date(act1.startDateTime).getTime()
    const e1 = new Date(act1.endDateTime).getTime()
    const s2 = new Date(act2.startDateTime).getTime()
    const e2 = new Date(act2.endDateTime).getTime()
    return s1 < e2 && e1 > s2
  }

  const handleJoinActivity = (activityId: number) => {
    if (!hasTicket) return
    setErrorMsg(null)

    const targetActivity = activities?.find((a) => a.id === activityId)
    if (!targetActivity) return

    // Verifica se há conflito de horário com as inscrições do participante
    const conflictingReg = myRegistrations.find((reg) => {
      return checkTimeOverlap(targetActivity, reg.activity)
    })

    if (conflictingReg) {
      setErrorMsg(
        `Conflito de horário! Você já está inscrito na atividade "${conflictingReg.activity.title}" (${formatTimeRange(
          conflictingReg.activity.startDateTime,
          conflictingReg.activity.endDateTime
        )}) que ocorre no mesmo horário.`
      )
      return
    }

    setActionPendingId(activityId)
    createRegistration(
      {
        activityId,
        ticketId: myTicket.id,
        registeredAt: new Date().toISOString(),
      },
      {
        onSettled: () => setActionPendingId(null),
        onError: (err: any) => {
          const message =
            err.response?.data?.error || err.message || 'Falha ao se inscrever na atividade'
          setErrorMsg(message)
        },
      }
    )
  }

  const handleLeaveActivity = (registrationId: number, activityId: number) => {
    setErrorMsg(null)
    setActionPendingId(activityId)
    deleteRegistration(registrationId, {
      onSettled: () => setActionPendingId(null),
      onError: (err: any) => {
        const message = err.response?.data?.error || err.message || 'Falha ao cancelar inscrição'
        setErrorMsg(message)
      }
    })
  }

  const formatTimeRange = (startStr: string, endStr: string) => {
    const start = new Date(startStr)
    const end = new Date(endStr)
    const options: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' }
    return `${start.toLocaleTimeString('pt-BR', options)} - ${end.toLocaleTimeString('pt-BR', options)}`
  }

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
  }

  const activitiesByDate: Record<string, typeof activities> = {}
  activities?.forEach(activity => {
    const dateKey = new Date(activity.startDateTime).toDateString()
    if (!activitiesByDate[dateKey]) {
      activitiesByDate[dateKey] = []
    }
    activitiesByDate[dateKey].push(activity)
  })

  const sortedDates = Object.keys(activitiesByDate).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime()
  )

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Programação de Atividades</h1>
          <p className="text-muted-foreground text-sm mt-1">Inscreva-se em palestras, painéis e workshops</p>
        </div>
      </div>

      {!hasTicket && (
        <div className="p-6 bg-primary/10 border border-primary/20 rounded-2xl flex items-start gap-4 max-w-2xl">
          <AlertCircle className="w-6 h-6 text-primary shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-foreground uppercase tracking-wider">Ingresso Requerido</h4>
            <p className="text-muted-foreground text-sm">
              Você precisa possuir um ingresso válido para se inscrever nas atividades do evento.
              Por favor, garanta o seu ingresso na aba correspondente antes de continuar.
            </p>
            <Link
              to="/tickets"
              className="inline-block text-primary hover:text-primary/80 text-xs font-bold uppercase tracking-wider transition"
            >
              Ir para Meus Ingressos &rarr;
            </Link>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-destructive/10 border border-destructive/25 rounded-xl text-destructive text-sm flex items-start gap-2 max-w-2xl">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Erro:</span> {errorMsg}
          </div>
        </div>
      )}

      {sortedDates.length > 0 ? (
        <div className="space-y-12">
          {sortedDates.map(dateKey => {
            const dateActivities = activitiesByDate[dateKey] || []
            const sortedActivities = [...dateActivities].sort(
              (a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime()
            )

            return (
              <div key={dateKey} className="space-y-6">
                <div className="border-l-4 border-primary pl-4">
                  <h2 className="text-lg font-black text-foreground capitalize">{formatDate(dateKey)}</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {sortedActivities.map(activity => {
                    const myReg = getMyRegistrationForActivity(activity.id)
                    const count = getRegistrationCount(activity.id)
                    const isFull = count >= activity.maxCapacity
                    const isPending = actionPendingId === activity.id

                    return (
                      <div
                        key={activity.id}
                        className={`bg-card border rounded-2xl p-6 flex flex-col justify-between gap-6 transition shadow-sm ${myReg
                          ? 'border-primary shadow-md'
                          : 'border-border hover:border-primary/40'
                          }`}
                      >
                        <div className="space-y-4">
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex flex-col gap-1.5">
                              <h3 className="text-lg font-bold text-foreground leading-snug">{activity.title}</h3>
                              {activity.type && (
                                <span className="inline-block self-start text-[10px] font-extrabold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest font-mono">
                                  {activity.type}
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-mono font-bold text-foreground bg-secondary border border-border px-2.5 py-1 rounded-lg shrink-0">
                              {formatTimeRange(activity.startDateTime, activity.endDateTime)}
                            </span>
                          </div>

                          <p className="text-muted-foreground text-sm line-clamp-3">{activity.description}</p>

                          <Link
                            to="/activities/$activityId"
                            params={{ activityId: String(activity.id) }}
                            className="inline-flex items-center gap-1.5 rounded-md text-xs font-bold uppercase tracking-wider text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Ver detalhes
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </Link>

                          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-muted-foreground pt-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <User className="w-4 h-4 text-primary shrink-0" />
                              <span className="truncate" title={activity.speaker}>{activity.speaker}</span>
                            </div>
                            <div className="flex items-center gap-1.5 min-w-0">
                              <MapPin className="w-4 h-4 text-primary shrink-0" />
                              <span className="truncate" title={activity.location}>{activity.location}</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Users className="w-4 h-4" />
                            <span>{count} / {activity.maxCapacity} vagas</span>
                          </div>

                          {myReg ? (
                            <AlertDialog>
                              <AlertDialogTrigger
                                disabled={isPending}
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-100 hover:bg-destructive/10 border border-emerald-200 hover:border-destructive/25 text-emerald-800 hover:text-destructive text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer disabled:opacity-50"
                              >
                                {isPending ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                                )}
                                <span>Inscrito</span>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Remover inscrição?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Você deixará de participar da atividade "{activity.title}". A vaga será liberada para outra pessoa.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Voltar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleLeaveActivity(myReg.id, activity.id)}
                                    disabled={isPending}
                                  >
                                    Confirmar remoção
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          ) : (
                            <button
                              onClick={() => handleJoinActivity(activity.id)}
                              disabled={isPending || !hasTicket || isFull}
                              className="px-4 py-2 bg-primary hover:bg-primary/90 border border-primary text-primary-foreground text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-primary"
                            >
                              {isPending ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : isFull ? (
                                'Esgotado'
                              ) : (
                                'Inscrever-se'
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="max-w-md mx-auto my-12 text-center p-8 bg-card border border-border rounded-2xl text-muted-foreground">
          Nenhuma atividade programada cadastrada.
        </div>
      )}
    </div>
  )
}
