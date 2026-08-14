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
  useActivityQuery,
  useSelfActivityCheckInMutation,
} from '@/features/activities/hooks/useActivities'

export const Route = createFileRoute(
  '/_authenticated/atividades/$activityId/registrar-presenca',
)({
  component: ActivitySelfCheckInPage,
})

function ActivitySelfCheckInPage() {
  const { activityId } = useParams({
    from: '/_authenticated/atividades/$activityId/registrar-presenca',
  })
  const id = Number(activityId)
  const { data: activity, isLoading, error } = useActivityQuery(id)
  const { mutate: selfCheckIn, isPending } = useSelfActivityCheckInMutation()
  const [result, setResult] = useState<{
    success: boolean
    message: string
  } | null>(null)

  if (isLoading) {
    return (
      <Loader2
        className="m-auto size-8 animate-spin text-primary"
        aria-label="Carregando atividade"
      />
    )
  }

  if (error || !activity || !Number.isFinite(id)) {
    return (
      <StatusCard
        success={false}
        message="Atividade não encontrada. Confira se o QR Code é válido."
      />
    )
  }

  const confirm = () => {
    setResult(null)
    selfCheckIn(id, {
      onSuccess: () =>
        setResult({
          success: true,
          message: 'Sua presença nesta atividade foi confirmada.',
        }),
      onError: (err: any) =>
        setResult({
          success: false,
          message:
            err.response?.data?.error ||
            'Não foi possível confirmar sua presença. Tente novamente.',
        }),
    })
  }

  return (
    <div className="mx-auto w-full max-w-lg space-y-6 py-8">
      <div className="rounded-3xl border border-border bg-card p-7 text-center shadow-sm">
        <QrCode className="mx-auto size-10 text-primary" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">
          Check-in na atividade
        </h1>
        <p className="mt-2 text-lg font-semibold text-foreground">
          {activity.title}
        </p>
        <p className="mt-2 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-4" aria-hidden="true" /> {activity.location}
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
            {isPending ? 'Confirmando presença...' : 'Confirmar minha presença'}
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
          to="/activities"
          className="mt-3 inline-block text-sm underline underline-offset-4"
        >
          Voltar às atividades
        </Link>
      )}
    </div>
  )
}
