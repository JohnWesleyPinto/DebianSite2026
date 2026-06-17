import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import {
  useCheckInsQuery,
  useDeleteCheckInMutation,
} from '@/features/checkins/hooks/useCheckIns'
import { useActivitiesQuery } from '@/features/activities/hooks/useActivities'
import {
  Search,
  Trash2,
  Loader2,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Filter,
} from 'lucide-react'

export const Route = createFileRoute('/_admin/admin/checkins')({
  component: AdminCheckInsPage,
})

function AdminCheckInsPage() {
  const { user: currentUser } = useAuth()
  const { data: checkIns, isLoading: checkInsLoading, error: checkInsError } = useCheckInsQuery()
  const { data: activities } = useActivitiesQuery()
  const { mutate: deleteCheckIn, isPending: deleting } = useDeleteCheckInMutation()

  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'CHECK_IN' | 'CHECK_OUT'>('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUCCESS' | 'FAILED'>('ALL')
  const [activityFilter, setActivityFilter] = useState<string>('ALL')

  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleUndo = (checkInId: number) => {
    if (confirm('Deseja realmente excluir/desfazer este registro de check-in?')) {
      setErrorMsg(null)
      setSuccessMsg(null)
      deleteCheckIn(checkInId, {
        onSuccess: () => {
          setSuccessMsg('Registro de check-in desfeito com sucesso!')
          setTimeout(() => setSuccessMsg(null), 4000)
        },
        onError: (err: any) => {
          const msg = err.response?.data?.error || err.message || 'Falha ao desfazer check-in'
          setErrorMsg(msg)
        }
      })
    }
  }

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  if (checkInsLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-red-500" />
          <p className="text-slate-400">Carregando logs de auditoria de check-in...</p>
        </div>
      </div>
    )
  }

  if (checkInsError) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-red-950/20 border border-red-900/50 rounded-2xl text-center space-y-4">
        <AlertTriangle className="w-12 h-12 mx-auto text-red-500" />
        <h3 className="text-lg font-bold text-white font-mono">Erro ao carregar auditoria</h3>
        <p className="text-slate-400 text-sm">Não foi possível carregar os registros de check-in. Por favor, tente novamente.</p>
      </div>
    )
  }

  // Statistics calculation
  const totalScans = checkIns?.length || 0
  const successfulCheckins = checkIns?.filter(c => c.type === 'CHECK_IN' && c.success).length || 0
  const successfulCheckouts = checkIns?.filter(c => c.type === 'CHECK_OUT' && c.success).length || 0
  const totalFailures = checkIns?.filter(c => !c.success).length || 0

  // Filtering logs
  const filteredCheckIns = checkIns?.filter(log => {
    const matchesSearch =
      log.ticket.participant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ticket.ticketCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.ticket.participant.cpf && log.ticket.participant.cpf.includes(searchQuery))

    const matchesType = typeFilter === 'ALL' || log.type === typeFilter
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'SUCCESS' && log.success) ||
      (statusFilter === 'FAILED' && !log.success)

    const matchesActivity =
      activityFilter === 'ALL' ||
      (activityFilter === 'EVENT' && !log.activity) ||
      (log.activity && String(log.activity.id) === activityFilter)

    return matchesSearch && matchesType && matchesStatus && matchesActivity
  }) || []

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">Auditoria de Check-ins</h1>
          <p className="text-slate-400 text-sm mt-1">Histórico completo de leituras, acessos e tentativas de credenciamento</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-850 p-6 rounded-2xl space-y-2">
          <p className="text-xs font-black text-slate-500 tracking-widest uppercase">Total de Leituras</p>
          <p className="text-2xl font-black text-white">{totalScans}</p>
        </div>
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-850 p-6 rounded-2xl space-y-2">
          <p className="text-xs font-black text-emerald-500 tracking-widest uppercase">Check-ins (Sucesso)</p>
          <p className="text-2xl font-black text-emerald-400">{successfulCheckins}</p>
        </div>
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-850 p-6 rounded-2xl space-y-2">
          <p className="text-xs font-black text-amber-500 tracking-widest uppercase">Check-outs (Sucesso)</p>
          <p className="text-2xl font-black text-amber-400">{successfulCheckouts}</p>
        </div>
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-850 p-6 rounded-2xl space-y-2">
          <p className="text-xs font-black text-red-500 tracking-widest uppercase">Leituras Falhas</p>
          <p className="text-2xl font-black text-red-400">{totalFailures}</p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-950/30 border border-emerald-900/50 rounded-xl text-emerald-450 text-sm">
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-xl text-red-400 text-sm flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />
          <div>
            <span className="font-semibold">Erro:</span> {errorMsg}
          </div>
        </div>
      )}

      {/* Advanced Filters */}
      <div className="bg-slate-900/30 border border-slate-850 p-6 rounded-3xl space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-850">
          <Filter className="w-4 h-4 text-red-500" />
          <h3 className="text-xs font-bold text-slate-350 tracking-wider uppercase">Filtros de Auditoria</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nome, código do ingresso ou CPF..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-red-650 transition"
            />
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-red-650 cursor-pointer"
          >
            <option value="ALL">Todos os Tipos</option>
            <option value="CHECK_IN">Apenas Check-in (Entrada)</option>
            <option value="CHECK_OUT">Apenas Check-out (Saída)</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-red-650 cursor-pointer"
          >
            <option value="ALL">Todos os Status</option>
            <option value="SUCCESS">Apenas Sucesso</option>
            <option value="FAILED">Apenas Falhas</option>
          </select>

          {/* Activity Filter */}
          <select
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value)}
            className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-red-650 cursor-pointer"
          >
            <option value="ALL">Todas as Atividades / Evento</option>
            <option value="EVENT">Credenciamento Geral (Evento)</option>
            {activities?.map(act => (
              <option key={act.id} value={act.id}>
                Atividade: {act.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-850 rounded-3xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/30 text-slate-400 text-[10px] font-black tracking-widest uppercase">
                <th className="py-4 px-6">Data / Hora</th>
                <th className="py-4 px-6">Participante</th>
                <th className="py-4 px-6">Ingresso</th>
                <th className="py-4 px-6">Local / Atividade</th>
                <th className="py-4 px-6 text-center">Tipo</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6">Operador</th>
                {currentUser?.role === 'ADMIN' && <th className="py-4 px-6 text-right">Ações</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-xs text-slate-300">
              {filteredCheckIns.length > 0 ? (
                filteredCheckIns.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-950/20 transition-all duration-150">
                    <td className="py-4 px-6 font-mono text-slate-400 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>{formatDateTime(log.timestamp)}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-0.5">
                        <p className="font-bold text-white">{log.ticket.participant.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {log.ticket.participant.cpf ? `CPF: ${log.ticket.participant.cpf}` : log.ticket.participant.email}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono font-semibold text-slate-400">
                      {log.ticket.ticketCode}
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-0.5 max-w-xs truncate">
                        <p className="font-bold truncate text-slate-200">
                          {log.activity ? log.activity.title : 'Credenciamento Geral'}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {log.activity ? `Sala: ${log.activity.location}` : 'Acesso Geral'}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center whitespace-nowrap">
                      <span className={`inline-block text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded border ${log.type === 'CHECK_IN'
                          ? 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-450 border-amber-500/20'
                        }`}>
                        {log.type === 'CHECK_IN' ? 'CHECK-IN' : 'CHECK-OUT'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center whitespace-nowrap">
                      {log.success ? (
                        <div className="inline-flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px]">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                          <span>SUCESSO</span>
                        </div>
                      ) : (
                        <div className="inline-flex flex-col items-center">
                          <div className="inline-flex items-center gap-1 text-red-400 font-bold bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded text-[10px] group relative cursor-help">
                            <XCircle className="w-3.5 h-3.5 text-red-500" />
                            <span>FALHA</span>
                          </div>
                          {log.failureReason && (
                            <p className="text-[9px] text-red-400/80 mt-1 max-w-[150px] leading-tight text-center">
                              {log.failureReason}
                            </p>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-semibold">{log.scannedByUser.name}</span>
                      </div>
                    </td>
                    {currentUser?.role === 'ADMIN' && (
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleUndo(log.id)}
                          disabled={deleting}
                          className="p-1.5 hover:bg-red-950/30 text-slate-500 hover:text-red-400 rounded-lg transition shrink-0 cursor-pointer"
                          title="Desfazer/Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={currentUser?.role === 'ADMIN' ? 8 : 7} className="py-12 px-6 text-center text-slate-500 italic">
                    Nenhum registro correspondente aos filtros foi encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
