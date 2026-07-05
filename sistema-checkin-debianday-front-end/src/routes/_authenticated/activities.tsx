import { createFileRoute, Link } from '@tanstack/react-router'
import {
  useActivitiesQuery,
  useRegistrationsQuery,
  useCreateRegistrationMutation,
  useDeleteRegistrationMutation,
} from '../../features/activities/hooks/useActivities'
import { useTicketsQuery } from '../../features/tickets/hooks/useTickets'
import { useAuth } from '../../features/auth/context/AuthContext'
import { MapPin, User, CheckCircle, Users, Loader2, AlertCircle } from 'lucide-react'
import { useState } from 'react'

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
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-red-500" />
          <p className="text-slate-400">Carregando programação de atividades...</p>
        </div>
      </div>
    )
  }

  const myTickets = tickets?.filter(t => t.participant.id === user?.id && t.status === 'ISSUED') || []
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
          <h1 className="text-3xl font-black tracking-tight text-white">Programação de Atividades</h1>
          <p className="text-slate-400 text-sm mt-1">Inscreva-se em palestras, painéis e workshops</p>
        </div>
      </div>

      {!hasTicket && (
        <div className="p-6 bg-red-950/20 border border-red-900/40 rounded-2xl flex items-start gap-4 max-w-2xl">
          <AlertCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Ingresso Requerido</h4>
            <p className="text-slate-400 text-sm">
              Você precisa possuir um ingresso ativo para se inscrever nas atividades do evento.
              Por favor, garanta o seu ingresso na aba correspondente antes de continuar.
            </p>
            <Link
              to="/tickets"
              className="inline-block text-red-500 hover:text-red-400 text-xs font-bold uppercase tracking-wider transition"
            >
              Ir para Meus Ingressos &rarr;
            </Link>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-xl text-red-400 text-sm flex items-start gap-2 max-w-2xl">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />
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
                <div className="border-l-4 border-red-650 pl-4">
                  <h2 className="text-lg font-black text-white capitalize">{formatDate(dateKey)}</h2>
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
                        className={`bg-slate-900/40 backdrop-blur-xl border rounded-2xl p-6 flex flex-col justify-between gap-6 transition ${myReg
                          ? 'border-red-600/40 shadow-md shadow-red-900/5'
                          : 'border-slate-850 hover:border-slate-800'
                          }`}
                      >
                        <div className="space-y-4">
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex flex-col gap-1.5">
                              <h3 className="text-lg font-bold text-white leading-snug">{activity.title}</h3>
                              {activity.type && (
                                <span className="inline-block self-start text-[10px] font-extrabold px-2 py-0.5 rounded bg-red-950/40 text-red-400 border border-red-900/30 uppercase tracking-widest font-mono">
                                  {activity.type}
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-500 bg-slate-950 border border-slate-850 px-2.5 py-1 rounded-lg shrink-0">
                              {formatTimeRange(activity.startDateTime, activity.endDateTime)}
                            </span>
                          </div>

                          <p className="text-slate-400 text-sm line-clamp-3">{activity.description}</p>

                          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-400 pt-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <User className="w-4 h-4 text-red-500 shrink-0" />
                              <span className="truncate" title={activity.speaker}>{activity.speaker}</span>
                            </div>
                            <div className="flex items-center gap-1.5 min-w-0">
                              <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                              <span className="truncate" title={activity.location}>{activity.location}</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-slate-850 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Users className="w-4 h-4 text-slate-400" />
                            <span>{count} / {activity.maxCapacity} vagas</span>
                          </div>

                          {myReg ? (
                            <button
                              onClick={() => handleLeaveActivity(myReg.id, activity.id)}
                              disabled={isPending}
                              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-950/20 hover:bg-red-950/20 border border-emerald-900/30 hover:border-red-900/40 text-emerald-400 hover:text-red-400 text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer disabled:opacity-50"
                            >
                              {isPending ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span className="group-hover:hidden">Inscrito</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleJoinActivity(activity.id)}
                              disabled={isPending || !hasTicket || isFull}
                              className="px-4 py-2 bg-slate-800 hover:bg-red-600 border border-slate-700 hover:border-red-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-800 disabled:hover:border-slate-700"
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
        <div className="max-w-md mx-auto my-12 text-center p-8 bg-slate-900/20 border border-slate-850 rounded-2xl text-slate-400">
          Nenhuma atividade programada cadastrada.
        </div>
      )}
    </div>
  )
}
