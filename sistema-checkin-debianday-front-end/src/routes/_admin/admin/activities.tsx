import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/features/auth/context/AuthContext'
import {
  activitySchema,
  activityRegistrationSchema,
  type ActivityInput,
  type ActivityRegistrationInput,
} from '@/features/activities/schemas/activity.schema'
import {
  useActivitiesQuery,
  useCreateActivityMutation,
  useUpdateActivityMutation,
  useDeleteActivityMutation,
  useDownloadActivityQrCode,
  useRegistrationsQuery,
  useCreateRegistrationMutation,
  useDeleteRegistrationMutation,
} from '@/features/activities/hooks/useActivities'
import { eventService } from '@/features/events/services/event.service'
import { ticketService } from '@/features/tickets/services/ticket.service'
import { Combobox } from '@/components/ui/combobox'
import {
  Search,
  Plus,
  Trash2,
  Edit,
  MapPin,
  X,
  Loader2,
  AlertTriangle,
  FileEdit,
  QrCode,
  Users,
} from 'lucide-react'

export const Route = createFileRoute('/_admin/admin/activities')({
  component: AdminActivitiesPage,
})

function AdminActivitiesPage() {
  const { user: currentUser } = useAuth()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'activities' | 'registrations'>('activities')
  const [searchQuery, setSearchQuery] = useState('')
  const [regSearchQuery, setRegSearchQuery] = useState('')

  // Modals state
  const [activityModalOpen, setActivityModalOpen] = useState(false)
  const [editingActivityId, setEditingActivityId] = useState<number | null>(null)
  const [regModalOpen, setRegModalOpen] = useState(false)

  // Feedback notifications
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Combobox states
  const [eventSearch, setEventSearch] = useState('')
  const { data: eventsList, isLoading: loadingEvents } = useQuery({
    queryKey: ['events-combobox', eventSearch],
    queryFn: () => eventService.findAll(eventSearch),
  })
  const eventOptions =
    eventsList?.map((e) => ({
      value: e.id,
      label: e.title,
    })) || []

  const [activitySearch, setActivitySearch] = useState('')
  const { data: activitiesSearchList, isLoading: loadingActivitiesSearch } = useQuery({
    queryKey: ['activities-combobox', activitySearch],
    queryFn: () => queryClient.ensureQueryData({
      queryKey: ['activities', activitySearch],
      queryFn: () => activityService.findAllActivities(activitySearch)
    }),
  })
  const activityService = {
    findAllActivities: async (search?: string) => {
      const { activityService: svc } = await import('@/features/activities/services/activity.service')
      return svc.findAllActivities(search)
    }
  }
  const activityOptions =
    activitiesSearchList?.map((a) => ({
      value: a.id,
      label: `${a.title} (${a.speaker})`,
    })) || []

  const [ticketSearch, setTicketSearch] = useState('')
  const { data: ticketsList, isLoading: loadingTickets } = useQuery({
    queryKey: ['tickets-combobox', ticketSearch],
    queryFn: () => ticketService.findAllTickets(ticketSearch),
  })
  const ticketOptions =
    ticketsList?.map((t) => ({
      value: t.id,
      label: `${t.participant.name} - ${t.ticketCode} (${t.ticketCategory.name})`,
    })) || []

  // Queries
  const { data: activities, isLoading: loadingActivities } = useActivitiesQuery(searchQuery)
  const { data: registrations, isLoading: loadingRegs } = useRegistrationsQuery()

  // Mutations
  const createActivityMutation = useCreateActivityMutation()
  const updateActivityMutation = useUpdateActivityMutation()
  const deleteActivityMutation = useDeleteActivityMutation()
  const { mutate: downloadQr, isPending: downloadingQr } = useDownloadActivityQrCode()

  const createRegistrationMutation = useCreateRegistrationMutation()
  const deleteRegistrationMutation = useDeleteRegistrationMutation()

  // Forms
  const {
    register: regActivity,
    handleSubmit: handleActivitySubmit,
    setValue: setActivityValue,
    watch: watchActivity,
    reset: resetActivity,
    formState: { errors: activityErrors },
  } = useForm<ActivityInput>({
    resolver: zodResolver(activitySchema),
  })

  const {
    handleSubmit: handleRegSubmit,
    setValue: setRegValue,
    watch: watchReg,
    reset: resetReg,
    formState: { errors: regErrors },
  } = useForm<ActivityRegistrationInput>({
    resolver: zodResolver(activityRegistrationSchema),
  })

  const selectedEventId = watchActivity('eventId')
  const selectedActivityId = watchReg('activityId')
  const selectedTicketId = watchReg('ticketId')

  // Activity actions
  const openCreateActivity = () => {
    setEditingActivityId(null)
    resetActivity({
      title: '',
      description: '',
      speaker: '',
      location: '',
      startDateTime: '',
      endDateTime: '',
      maxCapacity: 50,
      eventId: undefined,
    })
    setErrorMsg(null)
    setSuccessMsg(null)
    setActivityModalOpen(true)
  }

  const openEditActivity = (activity: any) => {
    setEditingActivityId(activity.id)
    resetActivity({
      title: activity.title,
      description: activity.description,
      speaker: activity.speaker,
      location: activity.location,
      startDateTime: new Date(activity.startDateTime).toISOString().slice(0, 16),
      endDateTime: new Date(activity.endDateTime).toISOString().slice(0, 16),
      maxCapacity: activity.maxCapacity,
      eventId: activity.event.id,
    })
    setErrorMsg(null)
    setSuccessMsg(null)
    setActivityModalOpen(true)
  }

  const onSubmitActivity = (data: ActivityInput) => {
    setErrorMsg(null)
    setSuccessMsg(null)

    const payload = {
      ...data,
      startDateTime: new Date(data.startDateTime).toISOString().slice(0, 19),
      endDateTime: new Date(data.endDateTime).toISOString().slice(0, 19),
    }

    if (editingActivityId !== null) {
      updateActivityMutation.mutate(
        { id: editingActivityId, data: payload },
        {
          onSuccess: () => {
            setSuccessMsg('Atividade atualizada com sucesso!')
            setActivityModalOpen(false)
          },
          onError: (err: any) => {
            setErrorMsg(err.response?.data?.error || err.message || 'Falha ao atualizar atividade')
          },
        }
      )
    } else {
      createActivityMutation.mutate(payload, {
        onSuccess: () => {
          setSuccessMsg('Atividade criada com sucesso!')
          setActivityModalOpen(false)
        },
        onError: (err: any) => {
          setErrorMsg(err.response?.data?.error || err.message || 'Falha ao criar atividade')
        },
      })
    }
  }

  const handleDeleteActivity = (id: number) => {
    if (!window.confirm('Tem certeza que deseja excluir esta atividade?')) return
    setErrorMsg(null)
    setSuccessMsg(null)

    deleteActivityMutation.mutate(id, {
      onSuccess: () => {
        setSuccessMsg('Atividade excluída com sucesso!')
      },
      onError: (err: any) => {
        setErrorMsg(err.response?.data?.error || err.message || 'Falha ao excluir atividade')
      },
    })
  }

  // Registration actions
  const openCreateReg = () => {
    resetReg({
      activityId: undefined,
      ticketId: undefined,
      registeredAt: new Date().toISOString().slice(0, 16),
    })
    setErrorMsg(null)
    setSuccessMsg(null)
    setRegModalOpen(true)
  }

  const onSubmitReg = (data: ActivityRegistrationInput) => {
    setErrorMsg(null)
    setSuccessMsg(null)

    const payload = {
      ...data,
      registeredAt: new Date(data.registeredAt).toISOString().slice(0, 19),
    }

    createRegistrationMutation.mutate(payload, {
      onSuccess: () => {
        setSuccessMsg('Inscrição criada com sucesso!')
        setRegModalOpen(false)
      },
      onError: (err: any) => {
        setErrorMsg(err.response?.data?.error || err.message || 'Falha ao realizar inscrição')
      },
    })
  }

  const handleDeleteReg = (id: number) => {
    if (!window.confirm('Tem certeza que deseja remover esta inscrição?')) return
    setErrorMsg(null)
    setSuccessMsg(null)

    deleteRegistrationMutation.mutate(id, {
      onSuccess: () => {
        setSuccessMsg('Inscrição removida com sucesso!')
      },
      onError: (err: any) => {
        setErrorMsg(err.response?.data?.error || err.message || 'Falha ao remover inscrição')
      },
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const isStaffOnly = currentUser?.role !== 'ADMIN'

  // Filter registrations locally based on search input
  const filteredRegs = registrations?.filter((r) => {
    const term = regSearchQuery.toLowerCase()
    return (
      r.activity.title.toLowerCase().includes(term) ||
      r.ticket.participant.name.toLowerCase().includes(term) ||
      r.ticket.ticketCode.toLowerCase().includes(term)
    )
  }) || []

  return (
    <div className="space-y-8">
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">Cronograma & Inscrições</h1>
          <p className="text-slate-400 text-sm mt-1">Gerencie atividades das salas e as inscrições correspondentes</p>
        </div>

        <div>
          {activeTab === 'activities' ? (
            <button
              onClick={openCreateActivity}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition-all shadow-lg hover:shadow-red-900/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Atividade</span>
            </button>
          ) : (
            <button
              onClick={openCreateReg}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition-all shadow-lg hover:shadow-red-900/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Inscrever Participante</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-850">
        <button
          onClick={() => setActiveTab('activities')}
          className={`px-6 py-3.5 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
            activeTab === 'activities'
              ? 'border-red-500 text-white font-black'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          Atividades
        </button>
        <button
          onClick={() => setActiveTab('registrations')}
          className={`px-6 py-3.5 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
            activeTab === 'registrations'
              ? 'border-red-500 text-white font-black'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          Inscrições
        </button>
      </div>

      {/* Alert Feedbacks */}
      {successMsg && (
        <div className="p-4 bg-emerald-950/20 border border-emerald-900/50 rounded-xl text-emerald-400 text-sm flex items-center gap-2 animate-in fade-in duration-200">
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-red-950/20 border border-red-900/50 rounded-xl text-red-400 text-sm flex items-start gap-2 animate-in fade-in duration-200">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* SEARCH FILTERS */}
      {activeTab === 'activities' ? (
        <div className="flex flex-col sm:flex-row gap-4 bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar atividades por título, palestrante, local..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-4 bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar inscrições por atividade, participante ou código..."
              value={regSearchQuery}
              onChange={(e) => setRegSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
            />
          </div>
        </div>
      )}

      {/* ACTIVITIES TAB CONTENT */}
      {activeTab === 'activities' && (
        <>
          {loadingActivities ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-red-500" />
            </div>
          ) : activities && activities.length > 0 ? (
            <div className="bg-slate-900/20 border border-slate-850 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 bg-slate-900/40 text-[10px] font-black text-slate-400 tracking-wider uppercase">
                      <th className="px-6 py-4">Atividade</th>
                      <th className="px-6 py-4">Palestrante</th>
                      <th className="px-6 py-4">Evento</th>
                      <th className="px-6 py-4">Local / Vagas</th>
                      <th className="px-6 py-4">Horário</th>
                      <th className="px-6 py-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/60">
                    {activities.map((activity) => (
                      <tr key={activity.id} className="hover:bg-slate-900/20 transition-all group">
                        <td className="px-6 py-4">
                          <div className="font-bold text-white text-sm">{activity.title}</div>
                          <div className="text-slate-400 text-xs mt-0.5 line-clamp-1 max-w-xs">
                            {activity.description}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-sm font-medium">
                          {activity.speaker}
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-sm">
                          {activity.event.title}
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-sm space-y-1">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>{activity.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Users className="w-3.5 h-3.5 shrink-0" />
                            <span>Capacidade: {activity.maxCapacity}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-400 space-y-1">
                          <div>Início: {formatDate(activity.startDateTime)}</div>
                          <div className="text-slate-500">Fim: {formatDate(activity.endDateTime)}</div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => downloadQr(activity.id)}
                              disabled={downloadingQr}
                              className="p-2 text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 rounded-lg transition"
                              title="Baixar QR Code da atividade"
                            >
                              <QrCode className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEditActivity(activity)}
                              className="p-2 text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 rounded-lg transition"
                              title="Editar atividade"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteActivity(activity.id)}
                              disabled={isStaffOnly}
                              className={`p-2 rounded-lg transition ${
                                isStaffOnly
                                  ? 'text-slate-600 bg-slate-900/10 cursor-not-allowed'
                                  : 'text-red-400 hover:text-white bg-red-950/20 hover:bg-red-900'
                              }`}
                              title={isStaffOnly ? 'Apenas administradores podem excluir' : 'Excluir atividade'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed border-slate-800 rounded-3xl bg-slate-900/10">
              <p className="text-slate-400 text-sm">Nenhuma atividade encontrada.</p>
            </div>
          )}
        </>
      )}

      {/* REGISTRATIONS TAB CONTENT */}
      {activeTab === 'registrations' && (
        <>
          {loadingRegs ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-red-500" />
            </div>
          ) : filteredRegs.length > 0 ? (
            <div className="bg-slate-900/20 border border-slate-850 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 bg-slate-900/40 text-[10px] font-black text-slate-400 tracking-wider uppercase">
                      <th className="px-6 py-4">Atividade</th>
                      <th className="px-6 py-4">Participante</th>
                      <th className="px-6 py-4">Ingresso / Código</th>
                      <th className="px-6 py-4">Data Inscrição</th>
                      <th className="px-6 py-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/60">
                    {filteredRegs.map((reg) => (
                      <tr key={reg.id} className="hover:bg-slate-900/20 transition-all group">
                        <td className="px-6 py-4">
                          <div className="font-bold text-white text-sm">{reg.activity.title}</div>
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-sm font-medium">
                          {reg.ticket.participant.name}
                        </td>
                        <td className="px-6 py-4 text-sm space-y-0.5">
                          <div className="text-white font-mono font-bold tracking-wider">{reg.ticket.ticketCode}</div>
                          <div className="text-slate-500 text-xs">{reg.ticket.ticketCategory.name}</div>
                        </td>
                        <td className="px-6 py-4 text-slate-400 text-xs font-semibold">
                          {formatDate(reg.registeredAt)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleDeleteReg(reg.id)}
                              disabled={isStaffOnly}
                              className={`p-2 rounded-lg transition ${
                                isStaffOnly
                                  ? 'text-slate-600 bg-slate-900/10 cursor-not-allowed'
                                  : 'text-red-400 hover:text-white bg-red-950/20 hover:bg-red-900'
                              }`}
                              title={isStaffOnly ? 'Apenas administradores podem remover' : 'Remover inscrição'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed border-slate-800 rounded-3xl bg-slate-900/10">
              <p className="text-slate-400 text-sm">Nenhuma inscrição encontrada.</p>
            </div>
          )}
        </>
      )}

      {/* ACTIVITY MODAL */}
      {activityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <FileEdit className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-bold text-white">
                  {editingActivityId !== null ? 'Editar Atividade' : 'Nova Atividade'}
                </h3>
              </div>
              <button
                onClick={() => setActivityModalOpen(false)}
                className="text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleActivitySubmit(onSubmitActivity)} className="p-6 space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Título
                </label>
                <input
                  type="text"
                  {...regActivity('title')}
                  placeholder="Ex: Minicurso de Docker e Kubernetes"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                />
                {activityErrors.title && (
                  <p className="text-xs text-red-500 font-medium">{activityErrors.title.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Descrição
                </label>
                <textarea
                  {...regActivity('description')}
                  placeholder="Aprenda a criar imagens e gerenciar contêineres..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                />
                {activityErrors.description && (
                  <p className="text-xs text-red-500 font-medium">{activityErrors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Palestrante
                  </label>
                  <input
                    type="text"
                    {...regActivity('speaker')}
                    placeholder="Carlos Oliveira"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {activityErrors.speaker && (
                    <p className="text-xs text-red-500 font-medium">{activityErrors.speaker.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Capacidade Máxima
                  </label>
                  <input
                    type="number"
                    {...regActivity('maxCapacity', { valueAsNumber: true })}
                    placeholder="30"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {activityErrors.maxCapacity && (
                    <p className="text-xs text-red-500 font-medium">{activityErrors.maxCapacity.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Local
                </label>
                <input
                  type="text"
                  {...regActivity('location')}
                  placeholder="Laboratório 3"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                />
                {activityErrors.location && (
                  <p className="text-xs text-red-500 font-medium">{activityErrors.location.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Início
                  </label>
                  <input
                    type="datetime-local"
                    {...regActivity('startDateTime')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {activityErrors.startDateTime && (
                    <p className="text-xs text-red-500 font-medium">{activityErrors.startDateTime.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Término
                  </label>
                  <input
                    type="datetime-local"
                    {...regActivity('endDateTime')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {activityErrors.endDateTime && (
                    <p className="text-xs text-red-500 font-medium">{activityErrors.endDateTime.message}</p>
                  )}
                </div>
              </div>

              {/* Event Combobox */}
              <Combobox
                label="Evento Vinculado"
                placeholder="Selecione um evento..."
                value={selectedEventId}
                onChange={(val) => setActivityValue('eventId', val as number, { shouldValidate: true })}
                onSearchChange={setEventSearch}
                options={eventOptions}
                loading={loadingEvents}
                error={activityErrors.eventId?.message}
              />

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setActivityModalOpen(false)}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-750 text-white font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createActivityMutation.isPending || updateActivityMutation.isPending}
                  className="px-5 py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {(createActivityMutation.isPending || updateActivityMutation.isPending) && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  <span>Salvar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REGISTRATION MODAL */}
      {regModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-bold text-white">Inscrever em Atividade</h3>
              </div>
              <button
                onClick={() => setRegModalOpen(false)}
                className="text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleRegSubmit(onSubmitReg)} className="p-6 space-y-5">
              {/* Activity Combobox */}
              <Combobox
                label="Atividade"
                placeholder="Selecione a atividade..."
                value={selectedActivityId}
                onChange={(val) => setRegValue('activityId', val as number, { shouldValidate: true })}
                onSearchChange={setActivitySearch}
                options={activityOptions}
                loading={loadingActivitiesSearch}
                error={regErrors.activityId?.message}
              />

              {/* Ticket Combobox */}
              <Combobox
                label="Participante / Ingresso"
                placeholder="Selecione o ingresso do participante..."
                value={selectedTicketId}
                onChange={(val) => setRegValue('ticketId', val as number, { shouldValidate: true })}
                onSearchChange={setTicketSearch}
                options={ticketOptions}
                loading={loadingTickets}
                error={regErrors.ticketId?.message}
              />

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setRegModalOpen(false)}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-750 text-white font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createRegistrationMutation.isPending}
                  className="px-5 py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {createRegistrationMutation.isPending && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  <span>Inscrever</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
