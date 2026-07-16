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
    email: string | null
    telefone: string | null
    contato: string | null
    emergencyPhone: string | null
    cidade: string | null
    college: string | null
    company: string | null
    professionalStatus: string | null
    ticket: string | null
    sigaa: boolean
    status: string | null
    shirt: string | null
    donation: string | null
    ticketCategory: string | null
  }>
}

export const metricsService = {
  get: async (eventId?: number, from?: string, to?: string): Promise<MetricsResponse> => {
    const response = await api.get<MetricsResponse>('/metrics', {
      params: {
        ...(eventId ? { eventId } : {}),
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
      },
    })
    return response.data
  },
}
