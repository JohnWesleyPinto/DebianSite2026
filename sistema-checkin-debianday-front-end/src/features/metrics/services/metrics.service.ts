import { api } from '@/lib/api'

export interface MetricsResponse {
  totalRegistrations: number
  periodRegistrations: number
  eventVacancies: Array<{
    eventId: number
    eventTitle: string
    categoryId: number
    categoryName: string
    remainingVacancies: number
  }>
  activityVacancies: Array<{
    activityId: number
    activityTitle: string
    eventTitle: string
    capacity: number
    registered: number
    remainingVacancies: number | null
  }>
  shirtInterests: Array<{
    name: string | null
    cpf: string | null
    ticket: string | null
    sigaa: boolean
    status: string | null
    shirt: string | null
    donation: string | null
    ticketCategory: string | null
  }>
}

export const metricsService = {
  get: async (from?: string, to?: string): Promise<MetricsResponse> => {
    const response = await api.get<MetricsResponse>('/metrics', {
      params: {
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
      },
    })
    return response.data
  },
}
