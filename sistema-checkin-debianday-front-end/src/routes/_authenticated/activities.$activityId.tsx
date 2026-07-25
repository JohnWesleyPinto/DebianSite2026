import { createFileRoute, Link, useParams } from '@tanstack/react-router'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Clock3,
  Loader2,
  MapPin,
  Presentation,
  User,
  Users,
} from 'lucide-react'
import { useActivityQuery } from '@/features/activities/hooks/useActivities'

export const Route = createFileRoute('/_authenticated/activities/$activityId')({
  component: ActivityDetailsPage,
})

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
})

const typeLabels: Record<string, string> = {
  WORKSHOP: 'Workshop',
  PALESTRA: 'Palestra',
  MINICURSO: 'Minicurso',
}

function ActivityDetailsPage() {
  const { activityId } = useParams({ from: '/_authenticated/activities/$activityId' })
  const parsedActivityId = Number(activityId)
  const { data: activity, isLoading, error } = useActivityQuery(parsedActivityId)

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="space-y-4 text-center">
          <Loader2 className="mx-auto size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Carregando detalhes da atividade...</p>
        </div>
      </div>
    )
  }

  if (error || !activity || !Number.isFinite(parsedActivityId)) {
    return (
      <div className="mx-auto my-12 max-w-md space-y-4 rounded-2xl border border-destructive/25 bg-destructive/10 p-8 text-center">
        <AlertTriangle className="mx-auto size-10 text-destructive" />
        <h1 className="text-xl font-bold text-foreground">Atividade indisponível</h1>
        <p className="text-sm text-muted-foreground">
          Esta atividade não foi encontrada ou não está disponível para inscrições.
        </p>
        <Link
          to="/activities"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" />
          Voltar à programação
        </Link>
      </div>
    )
  }

  const start = new Date(activity.startDateTime)
  const end = new Date(activity.endDateTime)

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/activities"
        className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" />
        Voltar à programação
      </Link>

      <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="grid md:grid-cols-[15rem_1fr]">
          <aside className="flex flex-col justify-between gap-8 bg-primary p-7 text-primary-foreground md:p-9">
            <div className="space-y-3">
              <CalendarDays className="size-7" aria-hidden="true" />
              <time
                dateTime={activity.startDateTime}
                className="block text-2xl font-black leading-tight capitalize"
              >
                {dateFormatter.format(start)}
              </time>
            </div>

            <div className="space-y-2 border-t border-primary-foreground/25 pt-6 font-mono">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Clock3 className="size-4" aria-hidden="true" />
                <span>{timeFormatter.format(start)} — {timeFormatter.format(end)}</span>
              </div>
              <p className="text-xs text-primary-foreground/75">Horário local de João Pessoa</p>
            </div>
          </aside>

          <div className="space-y-9 p-7 md:p-10 lg:p-12">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {activity.type && (
                  <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 font-mono text-[10px] font-black uppercase tracking-widest text-primary">
                    {typeLabels[activity.type] || activity.type}
                  </span>
                )}
                {activity.status === 'BLOCKED' && (
                  <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 font-mono text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">
                    Inscrições bloqueadas
                  </span>
                )}
              </div>
              <h1 className="max-w-3xl text-3xl font-black leading-tight tracking-tight text-foreground md:text-5xl">
                {activity.title}
              </h1>
              <p className="max-w-3xl whitespace-pre-line text-base leading-7 text-muted-foreground">
                {activity.description}
              </p>
            </header>

            <dl className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
              <DetailItem icon={User} label="Palestrante" value={activity.speaker} />
              <DetailItem icon={MapPin} label="Local" value={activity.location} />
              <DetailItem icon={Presentation} label="Evento" value={activity.event.title} />
              <DetailItem icon={Users} label="Capacidade" value={`${activity.maxCapacity} participantes`} />
            </dl>
          </div>
        </div>
      </article>
    </div>
  )
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User
  label: string
  value: string
}) {
  return (
    <div className="flex gap-3 bg-card p-5">
      <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
      <div>
        <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {label}
        </dt>
        <dd className="mt-1 text-sm font-semibold text-foreground">{value}</dd>
      </div>
    </div>
  )
}
