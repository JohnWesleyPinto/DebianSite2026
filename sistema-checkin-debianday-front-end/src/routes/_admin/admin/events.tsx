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
  useDownloadEventQrCode,
} from '@/features/events/hooks/useEvents'
import { userService } from '@/features/auth/services/user.service'
import { eventService } from '@/features/events/services/event.service'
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
  FileText,
  QrCode,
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

const fieldClass = 'w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all text-sm font-medium'
const labelClass = 'text-xs font-mono font-bold tracking-widest text-muted-foreground uppercase'
const errorClass = 'text-xs text-destructive font-medium'

function AdminEventsPage() {
  const { user: currentUser } = useAuth()
  const { language } = useLanguage()
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEventId, setEditingEventId] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [participantsPdfPendingId, setParticipantsPdfPendingId] = useState<number | null>(null)
  const [qrPendingId, setQrPendingId] = useState<number | null>(null)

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
  const { mutate: downloadQrCode } = useDownloadEventQrCode()

  const handleDownloadQrCode = (eventId: number) => {
    setQrPendingId(eventId)
    setErrorMsg(null)
    downloadQrCode(eventId, {
      onError: () => setErrorMsg('Não foi possível baixar o QR Code de auto check-in.'),
      onSettled: () => setQrPendingId(null),
    })
  }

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

  const getStatusLabel = (status: string) => {
    const labels: Record<string, { pt: string; en: string }> = {
      DRAFT: { pt: 'Rascunho', en: 'Draft' },
      PUBLISHED: { pt: 'Publicado', en: 'Published' },
      COMPLETED: { pt: 'Finalizado', en: 'Completed' },
      CANCELLED: { pt: 'Cancelado', en: 'Cancelled' },
    }
    const label = labels[status]
    if (!label) return status
    return language === 'en-US' ? label.en : label.pt
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return (
          <span className="bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {getStatusLabel(status)}
          </span>
        )
      case 'DRAFT':
        return (
          <span className="bg-secondary text-secondary-foreground border border-border px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {getStatusLabel(status)}
          </span>
        )
      case 'CANCELLED':
        return (
          <span className="bg-destructive/10 text-destructive border border-destructive/25 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {getStatusLabel(status)}
          </span>
        )
      case 'COMPLETED':
        return (
          <span className="bg-muted text-foreground border border-border px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {getStatusLabel(status)}
          </span>
        )
      default:
        return (
          <span className="bg-muted text-muted-foreground border border-border px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            {status}
          </span>
        )
    }
  }

  const openParticipantsPdf = async (eventId: number) => {
    const tab = window.open('', '_blank')
    setParticipantsPdfPendingId(eventId)
    setErrorMsg(null)
    try {
      const blob = await eventService.getParticipantsPdf(eventId)
      const url = window.URL.createObjectURL(blob)
      if (tab) {
        tab.location.href = url
      } else {
        window.location.href = url
      }
      window.setTimeout(() => window.URL.revokeObjectURL(url), 60_000)
    } catch (err: any) {
      tab?.close()
      setErrorMsg(err.message || 'Falha ao abrir lista de participantes')
    } finally {
      setParticipantsPdfPendingId(null)
    }
  }

  const isStaffOnly = currentUser?.role !== 'ADMIN'

  return (
    <div className="space-y-8">
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">{language === 'en-US' ? 'Events' : 'Eventos'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{language === 'en-US' ? 'Manage events registered in the system' : 'Gerencie os eventos cadastrados no sistema'}</p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 text-primary-foreground font-bold text-sm rounded-xl transition-all shadow-lg hover:shadow-primary/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'en-US' ? 'Create Event' : 'Criar Evento'}</span>
        </button>
      </div>

      {/* Alert Feedbacks */}
      {successMsg && (
        <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-primary text-sm flex items-center gap-2">
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-destructive/10 border border-destructive/25 rounded-xl text-destructive text-sm flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 border border-border rounded-2xl">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={language === 'en-US' ? 'Search events by title, description or location...' : 'Buscar eventos por título, descrição ou local...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all text-sm font-medium"
          />
        </div>
      </div>

      {/* Events List / Table */}
      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : events && events.length > 0 ? (
        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-secondary text-[10px] font-black text-muted-foreground tracking-wider uppercase">
                  <th className="px-6 py-4">{language === 'en-US' ? 'Event' : 'Evento'}</th>
                  <th className="px-6 py-4">{language === 'en-US' ? 'Organizer' : 'Organizador'}</th>
                  <th className="px-6 py-4">{language === 'en-US' ? 'Location' : 'Local'}</th>
                  <th className="px-6 py-4">{language === 'en-US' ? 'Dates' : 'Datas'}</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">{language === 'en-US' ? 'Actions' : 'Ações'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-muted/50 transition-all group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-foreground text-sm">{event.title}</div>
                      <div className="text-muted-foreground text-xs mt-0.5 line-clamp-1 max-w-xs">
                        {event.description}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-foreground text-sm font-medium">
                      {event.organizer.name}
                    </td>
                    <td className="px-6 py-4 text-foreground text-sm">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate max-w-[150px]">{event.location}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-muted-foreground space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Início: {formatDate(event.startDateTime)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span>Fim: {formatDate(event.endDateTime)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(event.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
	                        <button
	                          onClick={() => openParticipantsPdf(event.id)}
	                          disabled={participantsPdfPendingId !== null}
	                          className="p-2 text-muted-foreground hover:text-foreground bg-secondary hover:bg-muted rounded-lg transition disabled:opacity-50"
	                          title="Abrir lista de inscritos em PDF"
	                        >
	                          {participantsPdfPendingId === event.id ? (
	                            <Loader2 className="w-4 h-4 animate-spin" />
	                          ) : (
	                            <FileText className="w-4 h-4" />
	                          )}
	                        </button>
	                        <button
	                          onClick={() => handleDownloadQrCode(event.id)}
	                          disabled={qrPendingId !== null}
	                          className="p-2 text-muted-foreground hover:text-foreground bg-secondary hover:bg-muted rounded-lg transition disabled:opacity-50"
	                          title="Baixar QR Code de auto check-in"
	                          aria-label={`Baixar QR Code de auto check-in de ${event.title}`}
	                        >
	                          {qrPendingId === event.id ? (
	                            <Loader2 className="w-4 h-4 animate-spin" />
	                          ) : (
	                            <QrCode className="w-4 h-4" />
	                          )}
	                        </button>
	                        <button
	                          onClick={() => openEditModal(event)}
                          className="p-2 text-muted-foreground hover:text-foreground bg-secondary hover:bg-muted rounded-lg transition"
                          title="Editar evento"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(event.id)}
                          disabled={isStaffOnly}
                          className={`p-2 rounded-lg transition ${
                            isStaffOnly
                              ? 'text-muted-foreground/50 bg-muted/40 cursor-not-allowed'
                              : 'text-destructive hover:text-destructive bg-destructive/10 hover:bg-destructive/15'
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
        <div className="text-center py-12 border border-dashed border-border rounded-3xl bg-card">
          <p className="text-muted-foreground text-sm">Nenhum evento encontrado.</p>
        </div>
      )}

      {/* Creation/Editing Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-card border border-border rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div className="flex items-center gap-2">
                <FileEdit className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-bold text-foreground">
                  {editingEventId !== null ? 'Editar Evento' : 'Novo Evento'}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-muted-foreground hover:text-foreground transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="space-y-1">
                <label className={labelClass}>
                  Título
                </label>
                <input
                  type="text"
                  {...register('title')}
                  placeholder="Ex: DebianDay PB 2026"
                  className={fieldClass}
                />
                {errors.title && (
                  <p className={errorClass}>{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className={labelClass}>
                  Descrição
                </label>
                <textarea
                  {...register('description')}
                  placeholder="Encontro anual da comunidade Debian..."
                  rows={3}
                  className={fieldClass}
                />
                {errors.description && (
                  <p className={errorClass}>{errors.description.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className={labelClass}>
                  Localização
                </label>
                <input
                  type="text"
                  {...register('location')}
                  placeholder="Ex: UFPB, João Pessoa"
                  className={fieldClass}
                />
                {errors.location && (
                  <p className={errorClass}>{errors.location.message}</p>
                )}
              </div>

              {/* Data e Hora de Início */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className={labelClass}>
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
                    className={fieldClass}
                  />
                  {errors.startDate && (
                    <p className={errorClass}>{errors.startDate.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className={labelClass}>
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
                    className={fieldClass}
                  />
                  {errors.startTime && (
                    <p className={errorClass}>{errors.startTime.message}</p>
                  )}
                </div>
              </div>

              {/* Data e Hora de Término */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className={labelClass}>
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
                    className={fieldClass}
                  />
                  {errors.endDate && (
                    <p className={errorClass}>{errors.endDate.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className={labelClass}>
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
                    className={fieldClass}
                  />
                  {errors.endTime && (
                    <p className={errorClass}>{errors.endTime.message}</p>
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
                <label className={labelClass}>
                  Status
                </label>
                <select
                  {...register('status')}
                  className={fieldClass}
                >
                  <option value="DRAFT">{getStatusLabel('DRAFT')}</option>
                  <option value="PUBLISHED">{getStatusLabel('PUBLISHED')}</option>
                  <option value="COMPLETED">{getStatusLabel('COMPLETED')}</option>
                  <option value="CANCELLED">{getStatusLabel('CANCELLED')}</option>
                </select>
                {errors.status && (
                  <p className={errorClass}>{errors.status.message}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-3 bg-secondary hover:bg-muted text-secondary-foreground font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="px-5 py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 text-primary-foreground font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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
