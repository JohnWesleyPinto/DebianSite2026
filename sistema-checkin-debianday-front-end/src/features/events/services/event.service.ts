import { api, fetchBlob } from '../../../lib/api'
import type { CheckInRecordResponse } from '../../checkins/services/checkin.service'
import type { EventInput } from '../schemas/event.schema'
import type { User } from '../../auth/store/authStore'

export interface EventResponse {
  id: number
  organizer: User
  title: string
  description: string
  location: string
  startDateTime: string
  endDateTime: string
  status: 'DRAFT' | 'PUBLISHED' | 'COMPLETED' | 'CANCELLED'
  createdAt: string
}

export const eventService = {
  findAll: async (search?: string): Promise<EventResponse[]> => {
    const response = await api.get<EventResponse[]>('/events', {
      params: search ? { search } : undefined,
    })
    return response.data
  },

  findById: async (id: number): Promise<EventResponse> => {
    const response = await api.get<EventResponse>(`/events/${id}`)
    return response.data
  },

  save: async (data: EventInput): Promise<EventResponse> => {
    const response = await api.post<EventResponse>('/events', data)
    return response.data
  },

  update: async (id: number, data: EventInput): Promise<EventResponse> => {
    const response = await api.put<EventResponse>(`/events/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/events/${id}`)
  },

  getParticipantsPdf: async (id: number): Promise<Blob> => {
    return fetchBlob(`/events/${id}/participants.pdf`)
  },

  downloadSelfCheckInQrCode: async (id: number): Promise<Blob> => {
    return fetchBlob(`/events/${id}/qrcode`)
  },

  selfCheckIn: async (id: number): Promise<CheckInRecordResponse> => {
    const response = await api.post<CheckInRecordResponse>(
      `/events/${id}/self-checkin`,
    )
    return response.data
  },

  registerUserToEvent: async (
    id: number,
    donationType?: string | null,
    emergencyPhone?: string | null,
    professionalStatus?: string | null,
    company?: string | null,
    sigaa?: boolean | null,
  ): Promise<any> => {
    const params: any = {}
    if (donationType) params.donationType = donationType
    if (emergencyPhone) params.emergencyPhone = emergencyPhone
    if (professionalStatus) params.professionalStatus = professionalStatus
    if (company) params.company = company
    if (sigaa !== undefined && sigaa !== null) params.sigaa = sigaa

    const response = await api.post<any>(`/events/${id}/register`, null, {
      params,
    })
    return response.data
  },
}
