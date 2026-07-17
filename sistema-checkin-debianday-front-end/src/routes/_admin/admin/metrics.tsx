import { createFileRoute } from '@tanstack/react-router'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type React from 'react'
import { metricsService } from '@/features/metrics/services/metrics.service'
import { useEventsQuery } from '@/features/events/hooks/useEvents'
import { BarChart3, Loader2, Shirt, Ticket, CalendarDays } from 'lucide-react'

export const Route = createFileRoute('/_admin/admin/metrics')({
  component: AdminMetricsPage,
})

function AdminMetricsPage() {
  const [eventId, setEventId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const { data: events } = useEventsQuery()

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['metrics', eventId, from, to],
    queryFn: () => metricsService.get(eventId ? Number(eventId) : undefined, from || undefined, to || undefined),
    placeholderData: keepPreviousData,
  })

  if (isLoading && !data) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-500" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">Métricas</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
            <span>Inscrições, vagas e interessados em camisa.</span>
            {isFetching && <Loader2 className="h-3.5 w-3.5 animate-spin text-red-400" />}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-200"
          >
            <option value="">Todos os eventos</option>
            {events?.map((event) => (
              <option key={event.id} value={event.id}>{event.title}</option>
            ))}
          </select>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-200"
          />
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-200"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard icon={Ticket} label="Inscritos no total" value={data?.totalRegistrations ?? 0} />
        <MetricCard icon={CalendarDays} label="Inscritos no período" value={data?.periodRegistrations ?? 0} />
        <MetricCard icon={Shirt} label="Interessados em camisa" value={data?.shirtInterests.length ?? 0} />
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">Vagas do evento</h2>
        <DataTable headers={['Evento', 'Categoria', 'Restantes']}>
          {data?.eventVacancies.map((item) => (
            <tr key={`${item.eventId}-${item.categoryId}`} className="border-b border-slate-850">
              <td className="px-4 py-3">{item.eventTitle}</td>
              <td className="px-4 py-3">{item.categoryName}</td>
              <td className="px-4 py-3 font-mono">{item.remainingVacancies}</td>
            </tr>
          ))}
        </DataTable>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">Vagas de workshops/atividades</h2>
        <DataTable headers={['Atividade', 'Evento', 'Inscritos', 'Restantes']}>
          {data?.activityVacancies.map((item) => (
            <tr key={item.activityId} className="border-b border-slate-850">
              <td className="px-4 py-3">{item.activityTitle}</td>
              <td className="px-4 py-3">{item.eventTitle}</td>
              <td className="px-4 py-3 font-mono">{item.registered}</td>
              <td className="px-4 py-3 font-mono">{item.remainingVacancies ?? 'Sem limite'}</td>
            </tr>
          ))}
        </DataTable>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">Interessados em receber a camisa</h2>
        <DataTable headers={['Nome', 'CPF', 'Email', 'Telefone', 'Contato', 'Emergência', 'Cidade', 'Faculdade', 'Empresa', 'Situação', 'Ticket', 'SIGAA', 'Status', 'Camisa', 'Doação', 'Categoria']}>
          {data?.shirtInterests.map((item, index) => (
            <tr key={item.ticket || `${item.name}-${index}`} className="border-b border-slate-850">
              <td className="px-4 py-3">{item.name || 'Não informado'}</td>
              <td className="px-4 py-3 font-mono">{item.cpf || 'Não informado'}</td>
              <td className="px-4 py-3">{item.email || 'Não informado'}</td>
              <td className="px-4 py-3">{item.telefone || 'Não informado'}</td>
              <td className="px-4 py-3">{item.contato || 'Não informado'}</td>
              <td className="px-4 py-3">{item.emergencyPhone || 'Não informado'}</td>
              <td className="px-4 py-3">{item.cidade || 'Não informado'}</td>
              <td className="px-4 py-3">{item.college || 'Não informado'}</td>
              <td className="px-4 py-3">{item.company || 'Não informado'}</td>
              <td className="px-4 py-3">{item.professionalStatus || 'Não informado'}</td>
              <td className="px-4 py-3 font-mono">{item.ticket || 'Não informado'}</td>
              <td className="px-4 py-3">{item.sigaa ? 'Sim' : 'Não'}</td>
              <td className="px-4 py-3">{item.status || 'Não informado'}</td>
              <td className="px-4 py-3">{item.shirt || 'Não informado'}</td>
              <td className="px-4 py-3">{item.donation || 'Não informado'}</td>
              <td className="px-4 py-3">{item.ticketCategory || 'Não informado'}</td>
            </tr>
          ))}
        </DataTable>
      </section>
    </div>
  )
}

function MetricCard({ icon: Icon, label, value }: { icon: typeof BarChart3; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-850 bg-slate-900/40 p-5">
      <div className="mb-3 flex items-center gap-2 text-slate-400">
        <Icon className="h-4 w-4" />
        <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-3xl font-black text-white">{value}</div>
    </div>
  )
}

function DataTable({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/40">
      <table className="w-full border-collapse text-left text-sm text-slate-100">
        <thead>
          <tr className="border-b border-slate-700 bg-slate-800 text-[10px] font-black uppercase tracking-wider text-white">
            {headers.map((header) => (
              <th key={header} className="px-4 py-3">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
