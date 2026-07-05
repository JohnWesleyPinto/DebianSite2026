import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/features/auth/context/AuthContext'
import { type EventInput } from '@/features/events/schemas/event.schema'
import {
  useEventsQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
} from '@/features/events/hooks/useEvents'
import { userService } from '@/features/auth/services/user.service'
import { Combobox } from '@/components/ui/combobox'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  Search,
  Plus,
  Trash2,
  Edit,
  Calendar,
  MapPin,
  X,
  Loader2,
  AlertTriangle,
  FileEdit,
} from 'lucide-react'

// Schema local para validação dos campos divididos de data e hora do evento
const eventFormSchema = z.object({
  title: z
    .string()
    .min(1, 'O título é obrigatório')
    .max(200, 'O título deve ter no máximo 200 caracteres'),
  description: z.string().min(1, 'A descrição é obrigatória'),
  location: z.string().min(1, 'A localização é obrigatória'),
  startDate: z
    .string()
    .min(1, 'A data de início é obrigatória')
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Formato inválido. Use DD/MM/AAAA'),
  startTime: z
    .string()
    .min(1, 'O horário de início é obrigatório')
    .regex(/^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato inválido (24h). Use HH:MM'),
  endDate: z
    .string()
    .min(1, 'A data de término é obrigatória')
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Formato inválido. Use DD/MM/AAAA'),
  endTime: z
    .string()
    .min(1, 'O horário de término é obrigatório')
    .regex(/^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato inválido (24h). Use HH:MM'),
  status: z.enum(['DRAFT', 'PUBLISHED', 'COMPLETED', 'CANCELLED']),
  organizerId: z.number(),
})

type EventFormInput = z.infer<typeof eventFormSchema>

export const Route = createFileRoute('/_admin/admin/events')({
  component: AdminEventsPage,
})

function AdminEventsPage() {
  const { user: currentUser } = useAuth()
  const { language } = useLanguage()
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEventId, setEditingEventId] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Combobox state for organizer search
  const [organizerSearch, setOrganizerSearch] = useState('')
  const { data: usersList, isLoading: loadingUsers } = useQuery({
    queryKey: ['users-combobox', organizerSearch],
    queryFn: () => userService.getAllUsers(organizerSearch),
  })

  const organizerOptions =
    usersList?.map((u) => ({
      value: u.id,
      label: `${u.name} (${u.email})`,
    })) || []

  // Fetch events
  const { data: events, isLoading } = useEventsQuery(searchQuery)

  // Mutations
  const createMutation = useCreateEventMutation()
  const updateMutation = useUpdateEventMutation()
  const deleteMutation = useDeleteEventMutation()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<EventFormInput>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: '',
      description: '',
      location: '',
      startDate: '',
      startTime: '',
      endDate: '',
      endTime: '',
      status: 'DRAFT',
    },
  })

  const selectedOrganizerId = watch('organizerId')

  const openCreateModal = () => {
    setEditingEventId(null)
    reset({
      title: '',
      description: '',
      location: '',
      startDate: '',
      startTime: '',
      endDate: '',
      endTime: '',
      status: 'DRAFT',
      organizerId: currentUser?.id || undefined,
    })
    setErrorMsg(null)
    setSuccessMsg(null)
    setModalOpen(true)
  }

  const openEditModal = (event: any) => {
    setEditingEventId(event.id)

    // Função auxiliar para extrair data (DD/MM/AAAA) e hora (HH:MM 24h)
    const parseDateTime = (dtStr: string) => {
      if (!dtStr) return { date: '', time: '' }
      const parts = dtStr.split('T')
      const rawDate = parts[0] || ''
      const time = parts[1] ? parts[1].slice(0, 5) : ''
      
      let date = ''
      if (rawDate) {
        const dParts = rawDate.split('-') // ["YYYY", "MM", "DD"]
        if (dParts.length === 3) {
          date = `${dParts[2]}/${dParts[1]}/${dParts[0]}` // "DD/MM/AAAA"
        }
      }
      return { date, time }
    }

    const start = parseDateTime(event.startDateTime)
    const end = parseDateTime(event.endDateTime)

    reset({
      title: event.title,
      description: event.description,
      location: event.location,
      startDate: start.date,
      startTime: start.time,
      endDate: end.date,
      endTime: end.time,
      status: event.status,
      organizerId: event.organizer.id,
    })
    setErrorMsg(null)
    setSuccessMsg(null)
    setModalOpen(true)
  }

  const onSubmit = (data: EventFormInput) => {
    setErrorMsg(null)
    setSuccessMsg(null)

    // Converte a data de DD/MM/AAAA para AAAA-MM-DD
    const formatDateForApi = (dateStr: string): string => {
      const parts = dateStr.split('/')
      if (parts.length !== 3) return ''
      return `${parts[2]}-${parts[1]}-${parts[0]}`
    }

    // Reconstrói as strings ISO para o backend (YYYY-MM-DDTHH:MM:SS)
    const payload: EventInput = {
      title: data.title,
      description: data.description,
      location: data.location,
      startDateTime: `${formatDateForApi(data.startDate)}T${data.startTime}:00`,
      endDateTime: `${formatDateForApi(data.endDate)}T${data.endTime}:00`,
      status: data.status,
      organizerId: data.organizerId,
    }

    if (editingEventId !== null) {
      updateMutation.mutate(
        { id: editingEventId, data: payload },
        {
          onSuccess: () => {
            setSuccessMsg('Evento atualizado com sucesso!')
            setModalOpen(false)
          },
          onError: (err: any) => {
            setErrorMsg(err.response?.data?.error || err.message || 'Falha ao atualizar evento')
          },
        }
      )
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          setSuccessMsg('Evento criado com sucesso!')
          setModalOpen(false)
        },
        onError: (err: any) => {
          setErrorMsg(err.response?.data?.error || err.message || 'Falha ao criar evento')
        },
      })
    }
  }

  const handleDelete = (id: number) => {
    if (!window.confirm('Tem certeza que deseja excluir este evento?')) return
    setErrorMsg(null)
    setSuccessMsg(null)

    deleteMutation.mutate(id, {
      onSuccess: () => {
        setSuccessMsg('Evento excluído com sucesso!')
      },
      onError: (err: any) => {
        setErrorMsg(err.response?.data?.error || err.message || 'Falha ao excluir evento')
      },
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return (
          <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {language === 'en-US' ? 'PUBLISHED' : 'PUBLICADO'}
          </span>
        )
      case 'DRAFT':
        return (
          <span className="bg-slate-500/20 text-slate-400 border border-slate-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {language === 'en-US' ? 'DRAFT' : 'RASCUNHO'}
          </span>
        )
      case 'CANCELLED':
        return (
          <span className="bg-red-500/20 text-red-400 border border-red-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {language === 'en-US' ? 'CANCELLED' : 'CANCELADO'}
          </span>
        )
      case 'COMPLETED':
        return (
          <span className="bg-purple-500/20 text-purple-400 border border-purple-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {language === 'en-US' ? 'COMPLETED' : 'FINALIZADO'}
          </span>
        )
      default:
        return (
          <span className="bg-slate-500/20 text-slate-400 border border-slate-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {status}
          </span>
        )
    }
  }

  const isStaffOnly = currentUser?.role !== 'ADMIN'

  return (
    <div className="space-y-8">
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">{language === 'en-US' ? 'Events' : 'Eventos'}</h1>
          <p className="text-slate-400 text-sm mt-1">{language === 'en-US' ? 'Manage events registered in the system' : 'Gerencie os eventos cadastrados no sistema'}</p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-red-650 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition-all shadow-lg hover:shadow-red-900/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'en-US' ? 'Create Event' : 'Criar Evento'}</span>
        </button>
      </div>

      {/* Alert Feedbacks */}
      {successMsg && (
        <div className="p-4 bg-emerald-950/20 border border-emerald-900/50 rounded-xl text-emerald-400 text-sm flex items-center gap-2">
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-red-950/20 border border-red-900/50 rounded-xl text-red-400 text-sm flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder={language === 'en-US' ? 'Search events by title, description or location...' : 'Buscar eventos por título, descrição ou local...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
          />
        </div>
      </div>

      {/* Events List / Table */}
      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-500" />
        </div>
      ) : events && events.length > 0 ? (
        <div className="bg-slate-900/20 border border-slate-850 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-850 bg-slate-900/40 text-[10px] font-black text-slate-400 tracking-wider uppercase">
                  <th className="px-6 py-4">{language === 'en-US' ? 'Event' : 'Evento'}</th>
                  <th className="px-6 py-4">{language === 'en-US' ? 'Organizer' : 'Organizador'}</th>
                  <th className="px-6 py-4">{language === 'en-US' ? 'Location' : 'Local'}</th>
                  <th className="px-6 py-4">{language === 'en-US' ? 'Dates' : 'Datas'}</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">{language === 'en-US' ? 'Actions' : 'Ações'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/60">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-slate-900/20 transition-all group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-white text-sm">{event.title}</div>
                      <div className="text-slate-400 text-xs mt-0.5 line-clamp-1 max-w-xs">
                        {event.description}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-sm font-medium">
                      {event.organizer.name}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-sm">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate max-w-[150px]">{event.location}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-400 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span>Início: {formatDate(event.startDateTime)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>Fim: {formatDate(event.endDateTime)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(event.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(event)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 rounded-lg transition"
                          title="Editar evento"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(event.id)}
                          disabled={isStaffOnly}
                          className={`p-2 rounded-lg transition ${
                            isStaffOnly
                              ? 'text-slate-600 bg-slate-900/10 cursor-not-allowed'
                              : 'text-red-400 hover:text-white bg-red-950/20 hover:bg-red-900'
                          }`}
                          title={isStaffOnly ? 'Apenas administradores podem excluir' : 'Excluir evento'}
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
          <p className="text-slate-400 text-sm">Nenhum evento encontrado.</p>
        </div>
      )}

      {/* Creation/Editing Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <FileEdit className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-bold text-white">
                  {editingEventId !== null ? 'Editar Evento' : 'Novo Evento'}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Título
                </label>
                <input
                  type="text"
                  {...register('title')}
                  placeholder="Ex: DebianDay PB 2026"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                />
                {errors.title && (
                  <p className="text-xs text-red-500 font-medium">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Descrição
                </label>
                <textarea
                  {...register('description')}
                  placeholder="Encontro anual da comunidade Debian..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                />
                {errors.description && (
                  <p className="text-xs text-red-500 font-medium">{errors.description.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Localização
                </label>
                <input
                  type="text"
                  {...register('location')}
                  placeholder="Ex: UFPB - Campus I, João Pessoa"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                />
                {errors.location && (
                  <p className="text-xs text-red-500 font-medium">{errors.location.message}</p>
                )}
              </div>

              {/* Data e Hora de Início */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Data de Início
                  </label>
                  <input
                    type="text"
                    placeholder="DD/MM/AAAA"
                    maxLength={10}
                    {...register('startDate', {
                      onChange: (e) => {
                        let value = e.target.value.replace(/\D/g, '')
                        if (value.length > 8) value = value.slice(0, 8)
                        let formatted = ''
                        if (value.length > 0) {
                          formatted += value.slice(0, 2)
                        }
                        if (value.length > 2) {
                          formatted += '/' + value.slice(2, 4)
                        }
                        if (value.length > 4) {
                          formatted += '/' + value.slice(4, 8)
                        }
                        e.target.value = formatted
                      }
                    })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {errors.startDate && (
                    <p className="text-xs text-red-500 font-medium">{errors.startDate.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Horário de Início
                  </label>
                  <input
                    type="text"
                    placeholder="HH:MM"
                    maxLength={5}
                    {...register('startTime', {
                      onChange: (e) => {
                        let value = e.target.value.replace(/\D/g, '')
                        if (value.length > 4) value = value.slice(0, 4)
                        let formatted = ''
                        if (value.length > 0) {
                          formatted += value.slice(0, 2)
                        }
                        if (value.length > 2) {
                          formatted += ':' + value.slice(2, 4)
                        }
                        e.target.value = formatted
                      }
                    })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {errors.startTime && (
                    <p className="text-xs text-red-500 font-medium">{errors.startTime.message}</p>
                  )}
                </div>
              </div>

              {/* Data e Hora de Término */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Data de Término
                  </label>
                  <input
                    type="text"
                    placeholder="DD/MM/AAAA"
                    maxLength={10}
                    {...register('endDate', {
                      onChange: (e) => {
                        let value = e.target.value.replace(/\D/g, '')
                        if (value.length > 8) value = value.slice(0, 8)
                        let formatted = ''
                        if (value.length > 0) {
                          formatted += value.slice(0, 2)
                        }
                        if (value.length > 2) {
                          formatted += '/' + value.slice(2, 4)
                        }
                        if (value.length > 4) {
                          formatted += '/' + value.slice(4, 8)
                        }
                        e.target.value = formatted
                      }
                    })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {errors.endDate && (
                    <p className="text-xs text-red-500 font-medium">{errors.endDate.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Horário de Término
                  </label>
                  <input
                    type="text"
                    placeholder="HH:MM"
                    maxLength={5}
                    {...register('endTime', {
                      onChange: (e) => {
                        let value = e.target.value.replace(/\D/g, '')
                        if (value.length > 4) value = value.slice(0, 4)
                        let formatted = ''
                        if (value.length > 0) {
                          formatted += value.slice(0, 2)
                        }
                        if (value.length > 2) {
                          formatted += ':' + value.slice(2, 4)
                        }
                        e.target.value = formatted
                      }
                    })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {errors.endTime && (
                    <p className="text-xs text-red-500 font-medium">{errors.endTime.message}</p>
                  )}
                </div>
              </div>

              {/* Organizer Combobox */}
              <Combobox
                label="Organizador"
                placeholder="Selecione um organizador..."
                value={selectedOrganizerId}
                onChange={(val) => setValue('organizerId', val as number, { shouldValidate: true })}
                onSearchChange={setOrganizerSearch}
                options={organizerOptions}
                loading={loadingUsers}
                error={errors.organizerId?.message}
              />

              <div className="space-y-1">
                <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Status
                </label>
                <select
                  {...register('status')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                >
                  <option value="DRAFT">Rascunho</option>
                  <option value="PUBLISHED">Publicado</option>
                  <option value="COMPLETED">Finalizado</option>
                  <option value="CANCELLED">Cancelado</option>
                </select>
                {errors.status && (
                  <p className="text-xs text-red-500 font-medium">{errors.status.message}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-750 text-white font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="px-5 py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  <span>Salvar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
