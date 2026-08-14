import { api, fetchBlob } from '../../../lib/api'
import type {
  ActivityInput,
  ActivityRegistrationInput,
} from '../schemas/activity.schema'
import type { EventResponse } from '../../events/services/event.service'
import type { TicketResponse } from '../../tickets/services/ticket.service'
import type { CheckInRecordResponse } from '../../checkins/services/checkin.service'

export interface ActivityResponse {
  id: number
  event: EventResponse
  title: string
  description: string
  speaker: string
  startDateTime: string
  endDateTime: string
  location: string
  maxCapacity: number
  type?: 'WORKSHOP' | 'PALESTRA' | 'MINICURSO'
  status: 'OPEN' | 'BLOCKED'
  createdAt: string
}

export interface ActivityRegistrationResponse {
  id: number
  activity: ActivityResponse
  ticket: TicketResponse
  registeredAt: string
  checkedInAt?: string
  checkedOutAt?: string
}

export const activityService = {
  findAllActivities: async (search?: string): Promise<ActivityResponse[]> => {
    const response = await api.get<ActivityResponse[]>('/activities', {
      params: search ? { search } : undefined,
    })
    return response.data
  },

  findActivityById: async (id: number): Promise<ActivityResponse> => {
    const response = await api.get<ActivityResponse>(`/activities/${id}`)
    return response.data
  },

  saveActivity: async (data: ActivityInput): Promise<ActivityResponse> => {
    const response = await api.post<ActivityResponse>('/activities', data)
    return response.data
  },

  updateActivity: async (
    id: number,
    data: ActivityInput,
  ): Promise<ActivityResponse> => {
    const response = await api.put<ActivityResponse>(`/activities/${id}`, data)
    return response.data
  },

  deleteActivityById: async (id: number): Promise<void> => {
    await api.delete(`/activities/${id}`)
  },

  getActivityQrCode: async (id: number): Promise<Blob> => {
    return fetchBlob(`/activities/${id}/qrcode`)
  },

  selfCheckIn: async (id: number): Promise<CheckInRecordResponse> => {
    const response = await api.post<CheckInRecordResponse>(
      `/activities/${id}/self-checkin`,
    )
    return response.data
  },

  getParticipantsPdf: async (id: number): Promise<Blob> => {
    return fetchBlob(`/activities/${id}/participants.pdf`)
  },

  findAllRegistrations: async (): Promise<ActivityRegistrationResponse[]> => {
    const response = await api.get<ActivityRegistrationResponse[]>(
      '/activities/registrations',
    )
    return response.data
  },

  findRegistrationById: async (
    id: number,
  ): Promise<ActivityRegistrationResponse> => {
    const response = await api.get<ActivityRegistrationResponse>(
      `/activities/registrations/${id}`,
    )
    return response.data
  },

  saveRegistration: async (
    data: ActivityRegistrationInput,
  ): Promise<ActivityRegistrationResponse> => {
    const response = await api.post<ActivityRegistrationResponse>(
      '/activities/registrations',
      data,
    )
    return response.data
  },

  updateRegistration: async (
    id: number,
    data: ActivityRegistrationInput,
  ): Promise<ActivityRegistrationResponse> => {
    const response = await api.put<ActivityRegistrationResponse>(
      `/activities/registrations/${id}`,
      data,
    )
    return response.data
  },

  deleteRegistrationById: async (id: number): Promise<void> => {
    await api.delete(`/activities/registrations/${id}`)
  },
}
