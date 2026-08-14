import { createFileRoute, Link, useParams } from '@tanstack/react-router'
import {
  AlertTriangle,
  CheckCircle,
  Loader2,
  MapPin,
  QrCode,
} from 'lucide-react'
import { useState } from 'react'
import {
  useEventQuery,
  useSelfCheckInMutation,
} from '@/features/events/hooks/useEvents'

export const Route = createFileRoute('/_authenticated/auto-checkin/$eventId')({
  component: SelfCheckInPage,
})

function SelfCheckInPage() {
  const { eventId } = useParams({
    from: '/_authenticated/auto-checkin/$eventId',
  })
  const id = Number(eventId)
  const { data: event, isLoading, error } = useEventQuery(id)
  const { mutate: selfCheckIn, isPending } = useSelfCheckInMutation()
  const [result, setResult] = useState<{
    success: boolean
    message: string
  } | null>(null)

  if (isLoading) {
    return (
      <Loader2
        className="m-auto size-8 animate-spin text-primary"
        aria-label="Carregando evento"
      />
    )
  }

  if (error || !event || !Number.isFinite(id)) {
    return (
      <StatusCard
        success={false}
        message="Evento não encontrado. Confira se o QR Code é válido."
      />
    )
  }

  const confirm = () => {
    setResult(null)
    selfCheckIn(id, {
      onSuccess: () =>
        setResult({
          success: true,
          message: 'Seu check-in foi realizado com sucesso.',
        }),
      onError: (err: any) =>
        setResult({
          success: false,
          message:
            err.response?.data?.error ||
            'Não foi possível realizar seu check-in. Tente novamente.',
        }),
    })
  }

  return (
    <div className="mx-auto w-full max-w-lg space-y-6 py-8">
      <div className="rounded-3xl border border-border bg-card p-7 text-center shadow-sm">
        <QrCode className="mx-auto size-10 text-primary" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">
          Auto check-in
        </h1>
        <p className="mt-2 text-lg font-semibold text-foreground">
          {event.title}
        </p>
        <p className="mt-2 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-4" aria-hidden="true" /> {event.location}
        </p>

        {!result?.success && (
          <button
            type="button"
            onClick={confirm}
            disabled={isPending}
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
          >
            {isPending && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            {isPending ? 'Realizando check-in...' : 'Confirmar meu check-in'}
          </button>
        )}
      </div>

      {result && (
        <StatusCard success={result.success} message={result.message} />
      )}
    </div>
  )
}

function StatusCard({
  success,
  message,
}: {
  success: boolean
  message: string
}) {
  const Icon = success ? CheckCircle : AlertTriangle
  return (
    <div
      role="status"
      className={`rounded-2xl border p-5 text-center ${
        success
          ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700'
          : 'border-destructive/25 bg-destructive/10 text-destructive'
      }`}
    >
      <Icon className="mx-auto size-8" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold">{message}</p>
      {!success && (
        <Link
          to="/events"
          className="mt-3 inline-block text-sm underline underline-offset-4"
        >
          Voltar aos eventos
        </Link>
      )}
    </div>
  )
}
