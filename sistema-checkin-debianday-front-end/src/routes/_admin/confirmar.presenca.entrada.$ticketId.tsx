import { createFileRoute, Link, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useTicketQuery } from '@/features/tickets/hooks/useTickets'
import { useActivitiesQuery } from '@/features/activities/hooks/useActivities'
import { useScanCheckInMutation } from '@/features/checkins/hooks/useCheckIns'
import {
  CheckCircle,
  XCircle,
  Loader2,
  AlertTriangle,
  ArrowLeft,
  Settings,
} from 'lucide-react'

export const Route = createFileRoute('/_admin/confirmar/presenca/entrada/$ticketId')({
  component: ConfirmCheckInPage,
})

function ConfirmCheckInPage() {
  const { ticketId } = useParams({ from: '/_admin/confirmar/presenca/entrada/$ticketId' })
  const parsedTicketId = Number(ticketId)

  const { user: currentUser } = useAuth()
  const { data: ticket, isLoading: ticketLoading, error: ticketError } = useTicketQuery(parsedTicketId)
  const { data: activities } = useActivitiesQuery()
  const { mutate: scanCheckIn, isPending: scanning } = useScanCheckInMutation()

  const [checkInType, setCheckInType] = useState<'CHECK_IN' | 'CHECK_OUT'>('CHECK_IN')
  const [selectedActivityId, setSelectedActivityId] = useState<string>('EVENT')
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null)

  const playBeep = (isSuccess: boolean) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioCtx.createOscillator()
      const gainNode = audioCtx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioCtx.destination)

      oscillator.type = 'sine'
      oscillator.frequency.value = isSuccess ? 800 : 300 // High pitch for success, low for failure
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime)

      oscillator.start()
      oscillator.stop(audioCtx.currentTime + 0.2)
    } catch (e) {
      console.error('Failed to play feedback audio:', e)
    }
  }

  const handleConfirm = () => {
    if (!ticket) return

    setScanResult(null)

    const payload = {
      ticketId: ticket.id,
      cpf: null,
      type: checkInType,
      activityId: selectedActivityId === 'EVENT' ? null : Number(selectedActivityId),
      scannedByUserId: currentUser?.id || null,
    }

    scanCheckIn(payload, {
      onSuccess: () => {
        playBeep(true)
        if (navigator.vibrate) navigator.vibrate(100)

        const typeStr = checkInType === 'CHECK_IN' ? 'Check-in (Entrada)' : 'Check-out (Saída)'
        const locationStr = selectedActivityId === 'EVENT' ? 'no Evento Geral' : `na Atividade`
        setScanResult({
          success: true,
          message: `${typeStr} processado com sucesso ${locationStr} para ${ticket.participant.name}!`,
        })
      },
      onError: (err: any) => {
        playBeep(false)
        if (navigator.vibrate) navigator.vibrate([100, 50, 100])

        const msg = err.response?.data?.error || err.message || 'Falha ao processar o check-in'
        setScanResult({
          success: false,
          message: msg,
        })
      },
    })
  }

  if (ticketLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-red-500" />
          <p className="text-slate-400">Buscando detalhes do ingresso...</p>
        </div>
      </div>
    )
  }

  if (ticketError || !ticket) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-red-950/20 border border-red-900/50 rounded-3xl text-center space-y-4">
        <AlertTriangle className="w-12 h-12 mx-auto text-red-500" />
        <h3 className="text-lg font-bold text-white font-mono">Ingresso não encontrado</h3>
        <p className="text-slate-400 text-sm">Não foi possível localizar o ingresso com ID #{ticketId}.</p>
        <Link
          to="/checkin"
          className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para Portaria
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <Link
          to="/checkin"
          className="inline-flex items-center gap-1.5 text-xs text-slate-450 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para Portaria
        </Link>
        <span className="text-xs font-mono text-slate-500">Credenciamento Manual</span>
      </div>

      <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-850 p-6 rounded-3xl space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1">
            <span className="text-[10px] font-black tracking-wider uppercase text-red-500 bg-red-500/10 px-2 py-0.5 rounded">
              {ticket.ticketCategory.event.title}
            </span>
            <h1 className="text-xl font-black text-white">{ticket.participant.name}</h1>
            <p className="text-xs text-slate-400 font-mono">
              {ticket.participant.cpf ? `CPF: ${ticket.participant.cpf}` : `Email: ${ticket.participant.email}`}
            </p>
          </div>
          <div className="text-right space-y-1">
            <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              {ticket.status}
            </span>
            <p className="text-xs text-slate-500 font-mono">#{ticket.ticketCode}</p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Operação</label>
              <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
                <button
                  type="button"
                  onClick={() => setCheckInType('CHECK_IN')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${checkInType === 'CHECK_IN'
                    ? 'bg-red-650 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                    }`}
                >
                  Entrada (Check-in)
                </button>
                <button
                  type="button"
                  onClick={() => setCheckInType('CHECK_OUT')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${checkInType === 'CHECK_OUT'
                    ? 'bg-slate-800 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                    }`}
                >
                  Saída (Check-out)
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Local / Atividade</label>
              <select
                value={selectedActivityId}
                onChange={(e) => setSelectedActivityId(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-350 focus:outline-none focus:border-red-650 cursor-pointer"
              >
                <option value="EVENT">Credenciamento Geral (Evento)</option>
                {activities?.map((act) => (
                  <option key={act.id} value={act.id}>
                    Atividade: {act.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleConfirm}
            disabled={scanning}
            className="w-full py-3 bg-red-650 hover:bg-red-600 disabled:bg-slate-850 disabled:text-slate-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-red-950/20 cursor-pointer"
          >
            {scanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Processando...
              </>
            ) : (
              <>
                <Settings className="w-4 h-4" /> Confirmar {checkInType === 'CHECK_IN' ? 'Entrada' : 'Saída'}
              </>
            )}
          </button>
        </div>
      </div>

      {scanResult && (
        <div className={`p-6 rounded-3xl border flex gap-4 ${scanResult.success
          ? 'bg-emerald-950/25 border-emerald-900/40 text-emerald-350'
          : 'bg-red-950/25 border-red-900/40 text-red-350'
          }`}>
          <div className="shrink-0">
            {scanResult.success ? (
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            ) : (
              <XCircle className="w-8 h-8 text-red-500" />
            )}
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-black uppercase tracking-wider">
              {scanResult.success ? 'Operação Concluída' : 'Erro no Credenciamento'}
            </h4>
            <p className="text-xs leading-relaxed">{scanResult.message}</p>
          </div>
        </div>
      )}
    </div>
  )
}
