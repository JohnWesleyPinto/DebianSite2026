import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  ticketSchema,
  ticketCategorySchema,
  type TicketInput,
  type TicketCategoryInput,
} from '@/features/tickets/schemas/ticket.schema'
import {
  useTicketsQuery,
  useCreateTicketMutation,
  useUpdateTicketMutation,
  useDeleteTicketMutation,
  useCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useDownloadTicketPdf,
  useDownloadTicketQrCode,
} from '@/features/tickets/hooks/useTickets'
import { eventService } from '@/features/events/services/event.service'
import { userService } from '@/features/auth/services/user.service'
import { ticketService } from '@/features/tickets/services/ticket.service'
import { Combobox } from '@/components/ui/combobox'
import { fetchBlob } from '@/lib/api'
import {
  Search,
  Plus,
  Trash2,
  Edit,
  X,
  Loader2,
  AlertTriangle,
  QrCode,
  FileText,
  DollarSign,
  Ticket,
} from 'lucide-react'

export const Route = createFileRoute('/_admin/admin/tickets')({
  component: AdminTicketsPage,
})

function AdminTicketsPage() {
  const { user: currentUser } = useAuth()
  const { language } = useLanguage()
  const [activeTab, setActiveTab] = useState<'tickets' | 'categories'>('tickets')
  const [ticketSearch, setTicketSearch] = useState('')
  const [catSearch, setCatSearch] = useState('')

  const [ticketModalOpen, setTicketModalOpen] = useState(false)
  const [editingTicketId, setEditingTicketId] = useState<number | null>(null)
  const [catModalOpen, setCatModalOpen] = useState(false)
  const [editingCatId, setEditingCatId] = useState<number | null>(null)

  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [pdfPendingId, setPdfPendingId] = useState<number | null>(null)
  const [qrPendingId, setQrPendingId] = useState<number | null>(null)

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

  const [categorySearch, setCategorySearch] = useState('')
  const { data: categoriesSearchList, isLoading: loadingCategoriesSearch } = useQuery({
    queryKey: ['categories-combobox', categorySearch],
    queryFn: () => ticketService.findAllCategories(categorySearch),
  })
  const categoryOptions =
    categoriesSearchList?.map((c) => ({
      value: c.id,
      label: `${c.name} (${c.event.title})`,
    })) || []

  const [participantSearch, setParticipantSearch] = useState('')
  const { data: usersList, isLoading: loadingUsers } = useQuery({
    queryKey: ['users-combobox', participantSearch],
    queryFn: () => userService.getAllUsers(participantSearch),
  })
  const participantOptions =
    usersList?.map((u) => ({
      value: u.id,
      label: `${u.name} (${u.email})`,
    })) || []

  const { data: tickets, isLoading: loadingTickets } = useTicketsQuery(ticketSearch)
  const { data: categories, isLoading: loadingCats } = useCategoriesQuery(catSearch)

  const createTicketMutation = useCreateTicketMutation()
  const updateTicketMutation = useUpdateTicketMutation()
  const deleteTicketMutation = useDeleteTicketMutation()
  const { mutate: downloadPdf } = useDownloadTicketPdf()
  const { mutate: downloadQr } = useDownloadTicketQrCode()

  const createCatMutation = useCreateCategoryMutation()
  const updateCatMutation = useUpdateCategoryMutation()
  const deleteCatMutation = useDeleteCategoryMutation()

  const {
    register: regTicket,
    handleSubmit: handleTicketSubmit,
    setValue: setTicketValue,
    watch: watchTicket,
    reset: resetTicket,
    formState: { errors: ticketErrors },
  } = useForm<TicketInput>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      status: 'ISSUED',
    },
  })

  const {
    register: regCat,
    handleSubmit: handleCatSubmit,
    setValue: setCatValue,
    watch: watchCat,
    reset: resetCat,
    formState: { errors: catErrors },
  } = useForm<TicketCategoryInput>({
    resolver: zodResolver(ticketCategorySchema),
    defaultValues: {
      price: 0,
      soldQuantity: 0,
    },
  })

  const selectedTicketCategoryId = watchTicket('ticketCategoryId')
  const selectedParticipantId = watchTicket('participantId')
  const selectedEventId = watchCat('eventId')

  const handleDownloadPdf = (ticketId: number) => {
    setErrorMsg(null)
    setPdfPendingId(ticketId)
    downloadPdf(ticketId, {
      onSuccess: () => setSuccessMsg('PDF baixado com sucesso.'),
      onError: (err: any) => setErrorMsg(err.message || 'Falha ao baixar PDF.'),
      onSettled: () => setPdfPendingId(null),
    })
  }

  const handleDownloadQr = (ticketId: number) => {
    setErrorMsg(null)
    setQrPendingId(ticketId)
    downloadQr(ticketId, {
      onSuccess: () => setSuccessMsg('QR Code baixado com sucesso.'),
      onError: (err: any) => setErrorMsg(err.message || 'Falha ao baixar QR Code.'),
      onSettled: () => setQrPendingId(null),
    })
  }

  const openCreateTicket = () => {
    setEditingTicketId(null)
    resetTicket({
      ticketCategoryId: undefined,
      participantId: undefined,
      status: 'ISSUED',
      qrCodePayload: '',
      purchasedAt: new Date().toISOString().slice(0, 16),
    })
    setErrorMsg(null)
    setSuccessMsg(null)
    setTicketModalOpen(true)
  }

  const openEditTicket = (ticket: any) => {
    setEditingTicketId(ticket.id)
    resetTicket({
      ticketCategoryId: ticket.ticketCategory.id,
      participantId: ticket.participant.id,
      status: ticket.status,
      qrCodePayload: ticket.qrCodePayload || '',
      purchasedAt: new Date(ticket.purchasedAt).toISOString().slice(0, 16),
    })
    setErrorMsg(null)
    setSuccessMsg(null)
    setTicketModalOpen(true)
  }

  const onSubmitTicket = (data: TicketInput) => {
    setErrorMsg(null)
    setSuccessMsg(null)

    const payload = {
      ...data,
      purchasedAt: new Date(data.purchasedAt).toISOString().slice(0, 19),
    }

    if (editingTicketId !== null) {
      updateTicketMutation.mutate(
        { id: editingTicketId, data: payload },
        {
          onSuccess: () => {
            setSuccessMsg('Ingresso atualizado com sucesso!')
            setTicketModalOpen(false)
          },
          onError: (err: any) => {
            setErrorMsg(err.response?.data?.error || err.message || 'Falha ao atualizar ingresso')
          },
        }
      )
    } else {
      createTicketMutation.mutate(payload, {
        onSuccess: () => {
          setSuccessMsg('Ingresso emitido com sucesso!')
          setTicketModalOpen(false)
        },
        onError: (err: any) => {
          setErrorMsg(err.response?.data?.error || err.message || 'Falha ao emitir ingresso')
        },
      })
    }
  }

  const handleDeleteTicket = (id: number) => {
    if (!window.confirm('Tem certeza que deseja excluir/cancelar este ingresso?')) return
    setErrorMsg(null)
    setSuccessMsg(null)

    deleteTicketMutation.mutate(id, {
      onSuccess: () => {
        setSuccessMsg('Ingresso excluído com sucesso!')
      },
      onError: (err: any) => {
        setErrorMsg(err.response?.data?.error || err.message || 'Falha ao excluir ingresso')
      },
    })
  }

  const openCreateCat = () => {
    setEditingCatId(null)
    resetCat({
      name: '',
      price: 0,
      maxCapacity: 100,
      soldQuantity: 0,
      eventId: undefined,
    })
    setErrorMsg(null)
    setSuccessMsg(null)
    setCatModalOpen(true)
  }

  const openEditCat = (cat: any) => {
    setEditingCatId(cat.id)
    resetCat({
      name: cat.name,
      price: cat.price,
      maxCapacity: cat.maxCapacity,
      soldQuantity: cat.soldQuantity,
      eventId: cat.event.id,
    })
    setErrorMsg(null)
    setSuccessMsg(null)
    setCatModalOpen(true)
  }

  const onSubmitCat = (data: TicketCategoryInput) => {
    setErrorMsg(null)
    setSuccessMsg(null)

    if (editingCatId !== null) {
      updateCatMutation.mutate(
        { id: editingCatId, data },
        {
          onSuccess: () => {
            setSuccessMsg('Categoria de ingresso atualizada com sucesso!')
            setCatModalOpen(false)
          },
          onError: (err: any) => {
            setErrorMsg(err.response?.data?.error || err.message || 'Falha ao atualizar categoria')
          },
        }
      )
    } else {
      createCatMutation.mutate(data, {
        onSuccess: () => {
          setSuccessMsg('Categoria de ingresso criada com sucesso!')
          setCatModalOpen(false)
        },
        onError: (err: any) => {
          setErrorMsg(err.response?.data?.error || err.message || 'Falha ao criar categoria')
        },
      })
    }
  }

  const handleDeleteCat = (id: number) => {
    if (!window.confirm('Tem certeza que deseja excluir esta categoria de ingresso?')) return
    setErrorMsg(null)
    setSuccessMsg(null)

    deleteCatMutation.mutate(id, {
      onSuccess: () => {
        setSuccessMsg('Categoria de ingresso excluída com sucesso!')
      },
      onError: (err: any) => {
        setErrorMsg(err.response?.data?.error || err.message || 'Falha ao excluir categoria')
      },
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ISSUED':
        return (
          <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            ATIVO (ISSUED)
          </span>
        )
      case 'USED':
        return (
          <span className="bg-purple-500/20 text-purple-400 border border-purple-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            CREDENCIADO (USED)
          </span>
        )
      case 'USED_OUT':
        return (
          <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            SAÍDA (USED_OUT)
          </span>
        )
      case 'CANCELLED':
        return (
          <span className="bg-red-500/20 text-red-400 border border-red-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            CANCELADO
          </span>
        )
      case 'REFUNDED':
        return (
          <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
            REEMBOLSADO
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
          <h1 className="text-3xl font-black tracking-tight text-white">{language === 'en-US' ? 'Tickets & Batches' : 'Ingressos & Lotes'}</h1>
          <p className="text-slate-400 text-sm mt-1">{language === 'en-US' ? 'Manage ticket emission and batch categories' : 'Gerencie a emissão de ingressos e categorias dos lotes'}</p>
        </div>

        <div>
          {activeTab === 'tickets' ? (
            <button
              onClick={openCreateTicket}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-red-650 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition-all shadow-lg hover:shadow-red-900/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'en-US' ? 'Emit Ticket' : 'Emitir Ingresso'}</span>
            </button>
          ) : (
            <button
              onClick={openCreateCat}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-red-650 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition-all shadow-lg hover:shadow-red-900/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'en-US' ? 'New Category' : 'Nova Categoria'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-850">
        <button
          onClick={() => setActiveTab('tickets')}
          className={`px-6 py-3.5 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${activeTab === 'tickets'
            ? 'border-red-500 text-white font-black'
            : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
        >
          {language === 'en-US' ? 'Tickets List' : 'Lista de Ingressos'}
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-6 py-3.5 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${activeTab === 'categories'
            ? 'border-red-500 text-white font-black'
            : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
        >
          {language === 'en-US' ? 'Batches & Categories' : 'Lotes & Categorias'}
        </button>
      </div>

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

      {activeTab === 'tickets' ? (
        <div className="flex flex-col sm:flex-row gap-4 bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar ingressos por código, participante, CPF, categoria..."
              value={ticketSearch}
              onChange={(e) => setTicketSearch(e.target.value)}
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
              placeholder="Buscar categorias por nome ou evento..."
              value={catSearch}
              onChange={(e) => setCatSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
            />
          </div>
        </div>
      )}

      {activeTab === 'tickets' && (
        <>
          {loadingTickets ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-red-500" />
            </div>
          ) : tickets && tickets.length > 0 ? (
            <div className="bg-slate-900/20 border border-slate-850 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 bg-slate-900/40 text-[10px] font-black text-slate-400 tracking-wider uppercase">
                      <th className="px-6 py-4">Ingresso / Código</th>
                      <th className="px-6 py-4">Participante</th>
                      <th className="px-6 py-4">Lote / Evento</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/60">
                    {tickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-slate-900/20 transition-all group">
                        <td className="px-6 py-4">
                          <div className="font-mono font-black text-white text-sm tracking-wider">
                            {ticket.ticketCode}
                          </div>
                          {ticket.qrCodePayload && (
                            <div className="text-[10px] text-slate-500 truncate max-w-[150px] font-mono">
                              {ticket.qrCodePayload}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-white text-sm">{ticket.participant.name}</div>
                          <div className="text-slate-400 text-xs mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span>{ticket.participant.email}</span>
                            {ticket.participant.sigaa && (
                              <span className="text-[9px] font-extrabold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">
                                SIGAA
                              </span>
                            )}
                            {ticket.wantsShirt && (
                              <span className="text-[9px] font-extrabold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">
                                CAMISA: {ticket.shirtSize}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-sm">
                          <div className="font-bold">{ticket.ticketCategory.name}</div>
                          <div className="text-slate-500 text-xs mt-0.5">{ticket.ticketCategory.event.title}</div>
                        </td>
                        <td className="px-6 py-4">{getStatusBadge(ticket.status)}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleDownloadPdf(ticket.id)}
                              disabled={pdfPendingId !== null}
                              className="p-2 text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 rounded-lg transition disabled:opacity-50 disabled:cursor-wait"
                              title="Baixar PDF do Ingresso"
                            >
                              {pdfPendingId === ticket.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <FileText className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadQr(ticket.id)}
                              disabled={qrPendingId !== null}
                              className="p-2 text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 rounded-lg transition disabled:opacity-50 disabled:cursor-wait"
                              title="Baixar QR Code"
                            >
                              {qrPendingId === ticket.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <QrCode className="w-4 h-4" />
                              )}
                            </button>
                            {ticket.wantsShirt && (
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
                                className="p-2 text-emerald-400 hover:text-white bg-emerald-950/20 hover:bg-emerald-900 border border-emerald-500/20 rounded-lg transition"
                                title="Visualizar Comprovante do PIX"
                              >
                                <DollarSign className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => openEditTicket(ticket)}
                              className="p-2 text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 rounded-lg transition"
                              title="Editar ingresso"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteTicket(ticket.id)}
                              disabled={isStaffOnly}
                              className={`p-2 rounded-lg transition ${isStaffOnly
                                ? 'text-slate-600 bg-slate-900/10 cursor-not-allowed'
                                : 'text-red-400 hover:text-white bg-red-950/20 hover:bg-red-900'
                                }`}
                              title={isStaffOnly ? 'Apenas administradores podem cancelar' : 'Excluir ingresso'}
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
              <p className="text-slate-400 text-sm">Nenhum ingresso encontrado.</p>
            </div>
          )}
        </>
      )}

      {activeTab === 'categories' && (
        <>
          {loadingCats ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-red-500" />
            </div>
          ) : categories && categories.length > 0 ? (
            <div className="bg-slate-900/20 border border-slate-850 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 bg-slate-900/40 text-[10px] font-black text-slate-400 tracking-wider uppercase">
                      <th className="px-6 py-4">Categoria de Lote</th>
                      <th className="px-6 py-4">Evento</th>
                      <th className="px-6 py-4">Preço</th>
                      <th className="px-6 py-4">Capacidade / Emitidos</th>
                      <th className="px-6 py-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/60">
                    {categories.map((cat) => (
                      <tr key={cat.id} className="hover:bg-slate-900/20 transition-all group">
                        <td className="px-6 py-4">
                          <div className="font-bold text-white text-sm">{cat.name}</div>
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-sm font-medium">
                          {cat.event.title}
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-sm font-mono font-bold">
                          {cat.price === 0 ? (
                            <span className="text-emerald-400 font-bold">GRÁTIS</span>
                          ) : (
                            <span>R$ {cat.price.toFixed(2)}</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-sm space-y-1">
                          <div>Capacidade: {cat.maxCapacity}</div>
                          <div className="text-slate-500 text-xs">Emitidos: {cat.soldQuantity}</div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditCat(cat)}
                              className="p-2 text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 rounded-lg transition"
                              title="Editar lote"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCat(cat.id)}
                              disabled={isStaffOnly}
                              className={`p-2 rounded-lg transition ${isStaffOnly
                                ? 'text-slate-600 bg-slate-900/10 cursor-not-allowed'
                                : 'text-red-400 hover:text-white bg-red-950/20 hover:bg-red-900'
                                }`}
                              title={isStaffOnly ? 'Apenas administradores podem excluir' : 'Excluir lote'}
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
              <p className="text-slate-400 text-sm">Nenhuma categoria encontrada.</p>
            </div>
          )}
        </>
      )}

      {ticketModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-bold text-white">
                  {editingTicketId !== null ? 'Editar Ingresso' : 'Emitir Novo Ingresso'}
                </h3>
              </div>
              <button
                onClick={() => setTicketModalOpen(false)}
                className="text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTicketSubmit(onSubmitTicket)} className="p-6 space-y-5">
              <Combobox
                label="Lote / Categoria de Ingresso"
                placeholder="Selecione o lote..."
                value={selectedTicketCategoryId}
                onChange={(val) => setTicketValue('ticketCategoryId', val as number, { shouldValidate: true })}
                onSearchChange={setCategorySearch}
                options={categoryOptions}
                loading={loadingCategoriesSearch}
                error={ticketErrors.ticketCategoryId?.message}
              />

              <Combobox
                label="Participante / Usuário"
                placeholder="Buscar participante..."
                value={selectedParticipantId}
                onChange={(val) => setTicketValue('participantId', val as number, { shouldValidate: true })}
                onSearchChange={setParticipantSearch}
                options={participantOptions}
                loading={loadingUsers}
                error={ticketErrors.participantId?.message}
              />

              <div className="space-y-1">
                <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Código QR Customizado (Payload - Opcional)
                </label>
                <input
                  type="text"
                  {...regTicket('qrCodePayload')}
                  placeholder="Ex: debianday-vip-custom"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Data da Emissão / Compra
                  </label>
                  <input
                    type="datetime-local"
                    {...regTicket('purchasedAt')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {ticketErrors.purchasedAt && (
                    <p className="text-xs text-red-500 font-medium">{ticketErrors.purchasedAt.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Status do Ingresso
                  </label>
                  <select
                    {...regTicket('status')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  >
                    <option value="ISSUED">Ativo (ISSUED)</option>
                    <option value="USED">Credenciado (USED)</option>
                    <option value="USED_OUT">Saída Registrada (USED_OUT)</option>
                    <option value="CANCELLED">Cancelado (CANCELLED)</option>
                    <option value="REFUNDED">Reembolsado (REFUNDED)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setTicketModalOpen(false)}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-750 text-white font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createTicketMutation.isPending || updateTicketMutation.isPending}
                  className="px-5 py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {(createTicketMutation.isPending || updateTicketMutation.isPending) && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  <span>Emitir</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {catModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-bold text-white">
                  {editingCatId !== null ? 'Editar Categoria' : 'Nova Categoria de Lote'}
                </h3>
              </div>
              <button
                onClick={() => setCatModalOpen(false)}
                className="text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCatSubmit(onSubmitCat)} className="p-6 space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                  Nome do Lote
                </label>
                <input
                  type="text"
                  {...regCat('name')}
                  placeholder="Ex: Entrada Geral (Lote 1)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                />
                {catErrors.name && (
                  <p className="text-xs text-red-500 font-medium">{catErrors.name.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Preço (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...regCat('price', { valueAsNumber: true })}
                    placeholder="0.00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {catErrors.price && (
                    <p className="text-xs text-red-500 font-medium">{catErrors.price.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                    Capacidade Máxima
                  </label>
                  <input
                    type="number"
                    {...regCat('maxCapacity', { valueAsNumber: true })}
                    placeholder="200"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-all text-sm font-medium"
                  />
                  {catErrors.maxCapacity && (
                    <p className="text-xs text-red-500 font-medium">{catErrors.maxCapacity.message}</p>
                  )}
                </div>
              </div>

              <Combobox
                label="Evento Vinculado"
                placeholder="Selecione o evento..."
                value={selectedEventId}
                onChange={(val) => setCatValue('eventId', val as number, { shouldValidate: true })}
                onSearchChange={setEventSearch}
                options={eventOptions}
                loading={loadingEvents}
                error={catErrors.eventId?.message}
              />

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setCatModalOpen(false)}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-750 text-white font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createCatMutation.isPending || updateCatMutation.isPending}
                  className="px-5 py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {(createCatMutation.isPending || updateCatMutation.isPending) && (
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
