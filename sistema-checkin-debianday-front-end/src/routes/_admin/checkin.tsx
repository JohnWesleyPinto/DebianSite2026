import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useAuth } from '../../features/auth/context/AuthContext'
import {
  useCheckInsQuery,
  useScanCheckInMutation,
  useDeleteCheckInMutation,
} from '../../features/checkins/hooks/useCheckIns'
import { useActivitiesQuery } from '../../features/activities/hooks/useActivities'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  CheckCircle,
  XCircle,
  Search,
  ArrowRightLeft,
  Calendar,
  Undo2,
  Loader2,
  Clock,
  QrCode,
  Camera,
  CameraOff,
  AlertTriangle,
  Wheat,
  CreditCard as CreditCardIcon,
} from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode'

export const Route = createFileRoute('/_admin/checkin')({
  component: CheckInPage,
})

function CheckInPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { language } = useLanguage()
  const isStaff = ['ADMIN', 'ORGANIZER', 'SUPPORT', 'CREDENCIADOR'].includes(user?.role || '')

  useEffect(() => {
    if (user && !isStaff) {
      navigate({ to: '/tickets' })
    }
  }, [user, isStaff, navigate])

  const [checkInType, setCheckInType] = useState<'CHECK_IN' | 'CHECK_OUT'>('CHECK_IN')
  const [selectedActivityId, setSelectedActivityId] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [isScanning, setIsScanning] = useState(false)
  const [scannerError, setScannerError] = useState<string | null>(null)

  const [lastResult, setLastResult] = useState<{
    success: boolean
    participantName?: string
    ticketCode?: string
    message: string
    donationAlreadyRegistered?: boolean
    existingDonationType?: string | null
  } | null>(null)

  // Donation selection state: aguarda operador selecionar tipo antes de enviar
  const [pendingDonationPayload, setPendingDonationPayload] = useState<any | null>(null)
  const [selectedDonationType, setSelectedDonationType] = useState<'FOOD' | 'PIX' | null>(null)

  const { data: checkIns } = useCheckInsQuery()
  const { data: activities } = useActivitiesQuery()
  const { mutate: scanCheckIn, isPending: scanning } = useScanCheckInMutation()
  const { mutate: deleteCheckIn, isPending: deleting } = useDeleteCheckInMutation()

  // Web Audio API success beep sound
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioCtx.createOscillator()
      const gainNode = audioCtx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioCtx.destination)

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime) // 800Hz beep
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15) // fades in 150ms

      oscillator.start(audioCtx.currentTime)
      oscillator.stop(audioCtx.currentTime + 0.15)
    } catch (e) {
      console.error('Audio beep failed:', e)
    }
  }

  // QR Code camera scanner effect
  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null

    if (isScanning) {
      setScannerError(null)
      // Small timeout to ensure the DOM element #qr-reader-container has fully mounted
      const timer = setTimeout(() => {
        try {
          html5QrCode = new Html5Qrcode('qr-reader-container')
          html5QrCode
            .start(
              { facingMode: 'environment' }, // Back camera preferred
              {
                fps: 10,
                qrbox: (width, height) => {
                  const size = Math.min(width, height) * 0.7
                  return { width: size, height: size }
                },
              },
              (decodedText) => {
                handleQrScanSuccess(decodedText)
              },
              () => {
                // Ignore silent scan frame failures
              }
            )
            .catch((err) => {
              console.error('Error starting QR Scanner:', err)
              setScannerError('Não foi possível acessar a câmera. Dê permissão e tente novamente.')
              setIsScanning(false)
            })
        } catch (err: any) {
          console.error('Error initializing html5-qrcode:', err)
          setScannerError('Erro de inicialização do leitor.')
          setIsScanning(false)
        }
      }, 100)

      return () => {
        clearTimeout(timer)
        if (html5QrCode && html5QrCode.isScanning) {
          html5QrCode.stop().catch((e) => console.error('Error stopping QR Scanner:', e))
        }
      }
    }
  }, [isScanning])

  const handleQrScanSuccess = (decodedText: string) => {
    setIsScanning(false)
    playBeep()
    if (navigator.vibrate) {
      navigator.vibrate(100) // 100ms haptic feedback
    }

    setLastResult(null)

    // 1. Process activity selection QR code
    const activityMatch = decodedText.match(/\/atividades\/(\d+)\/registrar-presenca/)
    if (activityMatch) {
      const actId = activityMatch[1]
      setSelectedActivityId(actId)
      const act = activities?.find((a) => String(a.id) === actId)
      setLastResult({
        success: true,
        message: `Atividade selecionada: "${act ? act.title : `ID ${actId}`}". Agora escaneie o ingresso para check-in/out.`,
      })
      return
    }

    // 2. Process ticket QR code
    let ticketId: number | null = null
    let cpf: string | null = null

    const ticketMatch = decodedText.match(/\/confirmar\/presenca\/entrada\/(\d+)/)
    if (ticketMatch) {
      ticketId = Number(ticketMatch[1])
    } else {
      const cleanDigits = decodedText.replace(/\D/g, '')
      if (cleanDigits.length === 11) {
        cpf = cleanDigits
      } else {
        const parsedId = Number(cleanDigits)
        if (!isNaN(parsedId) && parsedId > 0) {
          ticketId = parsedId
        }
      }
    }

    if (!ticketId && !cpf) {
      setLastResult({
        success: false,
        message: `Código QR não reconhecido: "${decodedText}".`,
      })
      return
    }

    const payload: any = {
      type: checkInType,
      activityId: selectedActivityId ? Number(selectedActivityId) : null,
      scannedByUserId: user?.id || null,
    }

    if (ticketId) payload.ticketId = ticketId
    if (cpf) payload.cpf = cpf

    // Para check-in de evento geral (sem atividade), verificar primeiro se precisa de doação
    // A API retornará donationAlreadyRegistered no response
    scanCheckIn(payload, {
      onSuccess: (data) => {
        // Se check-in de evento (sem atividade) e doação não registrada ainda
        if (!selectedActivityId && data.success && !data.donationAlreadyRegistered) {
          // Salvar payload para reenvio com donationType
          setPendingDonationPayload(payload)
          setSelectedDonationType(null)
          setLastResult({
            success: true,
            participantName: data.ticket?.participant?.name || 'Participante',
            ticketCode: data.ticket?.ticketCode,
            message: `${checkInType === 'CHECK_IN' ? 'Entrada' : 'Saída'} registrada! Selecione o tipo de contribuição abaixo:`,
            donationAlreadyRegistered: false,
            existingDonationType: null,
          })
        } else {
          setPendingDonationPayload(null)
          setLastResult({
            success: data.success,
            participantName: data.ticket?.participant?.name || 'Participante',
            ticketCode: data.ticket?.ticketCode,
            message: data.success
              ? `${checkInType === 'CHECK_IN' ? 'Entrada' : 'Saída'} registrada com sucesso!${
                  data.donationAlreadyRegistered ? '' : ''
                }`
              : `Falha: ${data.failureReason || 'Erro desconhecido'}`,
            donationAlreadyRegistered: data.donationAlreadyRegistered ?? false,
            existingDonationType: data.ticket?.donationType ?? null,
          })
        }
      },
      onError: (err: any) => {
        const errMsg = err.response?.data?.error || err.message || 'Erro ao processar check-in'
        setLastResult({
          success: false,
          message: errMsg,
        })
      },
    })
  }

  const handleConfirmDonation = () => {
    if (!pendingDonationPayload || !selectedDonationType) return
    const payload = { ...pendingDonationPayload, donationType: selectedDonationType }
    scanCheckIn(payload, {
      onSuccess: (data) => {
        setPendingDonationPayload(null)
        setLastResult({
          success: data.success,
          participantName: data.ticket?.participant?.name || 'Participante',
          ticketCode: data.ticket?.ticketCode,
          message: data.success
            ? `${checkInType === 'CHECK_IN' ? 'Entrada' : 'Saída'} registrada com sucesso!`
            : `Falha: ${data.failureReason || 'Erro desconhecido'}`,
          donationAlreadyRegistered: false,
          existingDonationType: selectedDonationType,
        })
        setSelectedDonationType(null)
      },
      onError: (err: any) => {
        const errMsg = err.response?.data?.error || err.message || 'Erro ao registrar doação'
        setLastResult((prev) => prev ? { ...prev, message: errMsg, success: false } : { success: false, message: errMsg })
      },
    })
  }

  if (user && !isStaff) {
    return null
  }

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setLastResult(null)
    const query = searchQuery.trim()
    const cleanDigits = query.replace(/\D/g, '')

    const payload: any = {
      type: checkInType,
      activityId: selectedActivityId ? Number(selectedActivityId) : null,
      scannedByUserId: user?.id || null,
    }

    if (cleanDigits.length === 11) {
      payload.cpf = cleanDigits
    } else {
      const parsedId = Number(cleanDigits)
      if (isNaN(parsedId)) {
        setLastResult({
          success: false,
          message: 'Entrada inválida. Digite um ID de ingresso (número) ou CPF (11 dígitos).',
        })
        return
      }
      payload.ticketId = parsedId
    }

    scanCheckIn(payload, {
      onSuccess: (data) => {
        if (!selectedActivityId && data.success && !data.donationAlreadyRegistered) {
          setPendingDonationPayload(payload)
          setSelectedDonationType(null)
          setLastResult({
            success: true,
            participantName: data.ticket?.participant?.name || 'Participante',
            ticketCode: data.ticket?.ticketCode,
            message: `${checkInType === 'CHECK_IN' ? 'Entrada' : 'Saída'} registrada! Selecione o tipo de contribuição abaixo:`,
            donationAlreadyRegistered: false,
            existingDonationType: null,
          })
        } else {
          setPendingDonationPayload(null)
          setLastResult({
            success: data.success,
            participantName: data.ticket?.participant?.name || 'Participante',
            ticketCode: data.ticket?.ticketCode,
            message: data.success
              ? `${checkInType === 'CHECK_IN' ? 'Entrada' : 'Saída'} registrada com sucesso!`
              : `Falha: ${data.failureReason || 'Erro desconhecido'}`,
            donationAlreadyRegistered: data.donationAlreadyRegistered ?? false,
            existingDonationType: data.ticket?.donationType ?? null,
          })
        }
        setSearchQuery('')
      },
      onError: (err: any) => {
        const errMsg = err.response?.data?.error || err.message || 'Erro ao processar check-in'
        setLastResult({
          success: false,
          message: errMsg,
        })
      },
    })
  }

  const handleUndo = (checkInId: number) => {
    if (confirm('Deseja realmente desfazer este registro de portaria?')) {
      deleteCheckIn(checkInId)
    }
  }

  const formatTime = (timeStr: string) => {
    return new Date(timeStr).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  return (
    <div className="space-y-10">
      <style>{`
        @keyframes scan {
          0%, 100% { top: 0%; }
          50% { top: 100%; }
        }
        .scanner-line {
          position: absolute;
          left: 0;
          right: 0;
          height: 3px;
          background: #ef4444;
          box-shadow: 0 0 10px #ef4444;
          animation: scan 2.5s linear infinite;
        }
      `}</style>

      <div>
        <h1 className="text-3xl font-black tracking-tight text-foreground">{language === 'en-US' ? 'Gate Scanner' : 'Scanner Portaria'}</h1>
        <p className="text-slate-400 text-sm mt-1">{language === 'en-US' ? 'Credential terminal and flow control of DebianDay' : 'Terminal de credenciamento e controle de fluxo do DebianDay'}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 space-y-6">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-red-500" />
              <span>{language === 'en-US' ? 'Check-in / Check-out Panel' : 'Painel de Entrada/Saída'}</span>
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setCheckInType('CHECK_IN')}
                className={`py-3.5 rounded-2xl font-bold text-sm tracking-wider uppercase transition border cursor-pointer ${
                  checkInType === 'CHECK_IN'
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-900/20'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {language === 'en-US' ? 'CHECK-IN (Entry)' : 'CHECK-IN (Entrada)'}
              </button>
              <button
                type="button"
                onClick={() => setCheckInType('CHECK_OUT')}
                className={`py-3.5 rounded-2xl font-bold text-sm tracking-wider uppercase transition border cursor-pointer ${
                  checkInType === 'CHECK_OUT'
                    ? 'bg-amber-600 border-amber-500 text-white shadow-lg shadow-amber-900/20'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {language === 'en-US' ? 'CHECK-OUT (Exit)' : 'CHECK-OUT (Saída)'}
              </button>
            </div>

            {/* QR Code Scanner Interface */}
            <div className="bg-slate-950/60 border border-slate-850 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-red-500" />
                  <span className="text-sm font-bold text-slate-200">{language === 'en-US' ? 'Camera QR Code Scanner' : 'Scanner QR Code por Câmera'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsScanning(!isScanning)}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                    isScanning
                      ? 'bg-red-950/30 text-red-400 border-red-900/40 hover:bg-red-950/50'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-850'
                  }`}
                >
                  {isScanning ? (
                    <>
                      <CameraOff className="w-3.5 h-3.5" />
                      <span>{language === 'en-US' ? 'Deactivate Camera' : 'Desativar Câmera'}</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5" />
                      <span>{language === 'en-US' ? 'Activate Camera' : 'Ativar Câmera'}</span>
                    </>
                  )}
                </button>
              </div>

              {isScanning && (
                <div className="relative mx-auto max-w-sm aspect-square bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-inner flex flex-col justify-center items-center">
                  <div id="qr-reader-container" className="w-full h-full" />
                  <div className="absolute inset-4 border-2 border-dashed border-red-500/30 rounded-xl pointer-events-none z-10" />
                  <div className="scanner-line z-10" />
                </div>
              )}

              {scannerError && (
                <div className="p-3 bg-red-950/20 border border-red-900/30 text-red-400 rounded-xl text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{scannerError}</span>
                </div>
              )}
            </div>

             <form onSubmit={handleScan} className="space-y-5 border-t border-slate-850 pt-6">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  {language === 'en-US' ? 'Related Activity / Event' : 'Atividade / Evento Relacionado'}
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-550" />
                  <select
                    value={selectedActivityId}
                    onChange={(e) => setSelectedActivityId(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:outline-none focus:border-red-655 text-slate-200 transition appearance-none cursor-pointer"
                  >
                    <option value="">{language === 'en-US' ? 'General Check-in (DebianDay Access)' : 'Credenciamento Geral (Acesso ao DebianDay)'}</option>
                    {activities?.map((act) => (
                      <option key={act.id} value={act.id}>
                        {act.title} ({act.speaker})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  {language === 'en-US' ? 'Ticket ID or Attendee CPF (Manual Entry)' : 'ID do Ingresso ou CPF do Participante (Entrada Manual)'}
                </label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-550" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={language === 'en-US' ? 'Type ticket ID or CPF (numbers only)' : 'Digite o ID do ingresso ou CPF (apenas números)'}
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:outline-none focus:border-red-655 text-slate-200 placeholder-slate-650 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={scanning}
                className={`w-full py-3.5 text-white font-bold rounded-xl transition shadow-lg cursor-pointer flex items-center justify-center gap-2 ${
                  checkInType === 'CHECK_IN'
                    ? 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-800'
                    : 'bg-amber-600 hover:bg-amber-700 disabled:bg-amber-800'
                }`}
              >
                {scanning ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{language === 'en-US' ? 'Processing Registry...' : 'Processando Registro...'}</span>
                  </>
                ) : (
                  <span>
                    {language === 'en-US'
                      ? `Register ${checkInType === 'CHECK_IN' ? 'Check-in' : 'Check-out'} (Manual)`
                      : `Registrar ${checkInType === 'CHECK_IN' ? 'Entrada' : 'Saída'} (Manual)`}
                  </span>
                )}
              </button>
            </form>

            {lastResult && (
              <div
                className={`p-6 border rounded-2xl flex flex-col gap-4 transition-all ${
                  lastResult.success
                    ? 'bg-emerald-950/20 border-emerald-900/50 text-emerald-400'
                    : 'bg-red-950/20 border-red-900/50 text-red-400'
                }`}
              >
                <div className="flex items-start gap-4">
                  {lastResult.success ? (
                    <CheckCircle className="w-8 h-8 shrink-0 text-emerald-500 mt-1" />
                  ) : (
                    <XCircle className="w-8 h-8 shrink-0 text-red-500 mt-1" />
                  )}
                  <div className="space-y-1 flex-1">
                    <h4 className="font-bold text-foreground text-base">{lastResult.message}</h4>
                    {lastResult.success && lastResult.participantName && (
                      <div className="text-slate-350 text-sm space-y-0.5">
                        <p>
                          <span className="font-semibold text-slate-200">Nome:</span> {lastResult.participantName}
                        </p>
                        {lastResult.ticketCode && (
                          <p>
                            <span className="font-semibold text-slate-200">Ingresso:</span> {lastResult.ticketCode}
                          </p>
                        )}
                        {/* Doação já registrada */}
                        {lastResult.donationAlreadyRegistered && lastResult.existingDonationType && (
                          <p className="mt-1">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                              {lastResult.existingDonationType === 'FOOD' ? (
                                <><Wheat className="w-3 h-3" /> Alimento já registrado</>
                              ) : (
                                <><CreditCardIcon className="w-3 h-3" /> PIX já registrado</>
                              )}
                            </span>
                          </p>
                        )}
                        {/* Doação já confirmada neste scan */}
                        {!lastResult.donationAlreadyRegistered && lastResult.existingDonationType && (
                          <p className="mt-1">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/25">
                              {lastResult.existingDonationType === 'FOOD' ? (
                                <><Wheat className="w-3 h-3" /> Doação: Alimento ✓</>
                              ) : (
                                <><CreditCardIcon className="w-3 h-3" /> Doação: PIX ✓</>
                              )}
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Seletor de tipo de doação (aparece só quando necessário) */}
                {lastResult.success && pendingDonationPayload && !lastResult.donationAlreadyRegistered && !lastResult.existingDonationType && (
                  <div className="border-t border-slate-800 pt-4 space-y-3">
                    <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      {language === 'en-US' ? 'Select Contribution Type:' : 'Selecione o Tipo de Contribuição:'}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setSelectedDonationType('FOOD')}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition cursor-pointer ${
                          selectedDonationType === 'FOOD'
                            ? 'border-amber-500 bg-amber-950/30 text-amber-400'
                            : 'border-slate-700 bg-slate-950/40 text-slate-400 hover:border-amber-700/50'
                        }`}
                      >
                        <Wheat className="w-5 h-5" />
                        <span className="text-[11px] font-bold">
                          {language === 'en-US' ? '2kg Food' : '2kg Alimento'}
                        </span>
                      </button>
                      <button
                        onClick={() => setSelectedDonationType('PIX')}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition cursor-pointer ${
                          selectedDonationType === 'PIX'
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-slate-700 bg-slate-950/40 text-slate-400 hover:border-primary/50'
                        }`}
                      >
                        <CreditCardIcon className="w-5 h-5" />
                        <span className="text-[11px] font-bold">
                          {language === 'en-US' ? 'PIX ($10-$30)' : 'PIX (R$ 10-30)'}
                        </span>
                      </button>
                    </div>
                    <button
                      onClick={handleConfirmDonation}
                      disabled={!selectedDonationType || scanning}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-xl transition cursor-pointer text-sm flex items-center justify-center gap-2"
                    >
                      {scanning && <Loader2 className="w-4 h-4 animate-spin" />}
                      {language === 'en-US' ? 'Confirm Donation' : 'Confirmar Contribuição'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 flex flex-col justify-between h-[500px]">
          <div className="space-y-4 overflow-hidden flex flex-col h-full">
            <h2 className="text-sm font-black tracking-widest text-slate-505 uppercase flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-500" />
              <span>{language === 'en-US' ? 'RECENT CHECK-INS LOG' : 'LOG DE ENTRADAS RECENTES'}</span>
            </h2>

            <div className="flex-1 overflow-y-auto pr-1 space-y-3">
              {checkIns && checkIns.length > 0 ? (
                checkIns.slice(0, 15).map((log) => (
                  <div
                    key={log.id}
                    className="p-3 bg-slate-950/50 border border-slate-850 rounded-xl flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-black text-[9px] uppercase px-1.5 py-0.5 rounded border ${
                            log.type === 'CHECK_IN'
                              ? 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-450 border-amber-500/20'
                          }`}
                        >
                          {log.type === 'CHECK_IN' ? 'IN' : 'OUT'}
                        </span>
                        <span className="text-slate-500 font-mono">{formatTime(log.timestamp)}</span>
                      </div>
                      <p className="text-foreground font-bold truncate">{log.ticket.participant.name}</p>
                      <p className="text-slate-400 text-[10px] truncate">
                        {log.activity ? log.activity.title : 'Geral (Entrada Evento)'}
                      </p>
                    </div>

                    <button
                      onClick={() => handleUndo(log.id)}
                      disabled={deleting}
                      className="p-1.5 hover:bg-red-950/30 text-slate-500 hover:text-red-400 rounded-lg transition shrink-0 cursor-pointer"
                      title="Desfazer"
                    >
                      <Undo2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 text-xs italic text-center pt-8">
                  Nenhum check-in registrado nas últimas horas.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
