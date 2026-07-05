import { api } from '../../../lib/api'
import type {
  CheckInRecordInput,
  CheckInScanInput,
} from '../schemas/checkin.schema'
import type { TicketResponse } from '../../tickets/services/ticket.service'
import type { User } from '../../auth/store/authStore'
import type { ActivityResponse } from '../../activities/services/activity.service'

export interface CheckInRecordResponse {
  id: number
  ticket: TicketResponse
  scannedByUser: User
  activity?: ActivityResponse
  timestamp: string
  type: 'CHECK_IN' | 'CHECK_OUT'
  success: boolean
  failureReason?: string
  donationAlreadyRegistered?: boolean
}

export const checkInService = {
  findAll: async (): Promise<CheckInRecordResponse[]> => {
    const response = await api.get<CheckInRecordResponse[]>('/checkins')
    return response.data
  },

  findById: async (id: number): Promise<CheckInRecordResponse> => {
    const response = await api.get<CheckInRecordResponse>(`/checkins/${id}`)
    return response.data
  },

  save: async (data: CheckInRecordInput): Promise<CheckInRecordResponse> => {
    const response = await api.post<CheckInRecordResponse>('/checkins', data)
    return response.data
  },

  deleteById: async (id: number): Promise<void> => {
    await api.delete(`/checkins/${id}`)
  },

  processScan: async (
    data: CheckInScanInput,
  ): Promise<CheckInRecordResponse> => {
    const response = await api.post<CheckInRecordResponse>(
      '/checkins/scan',
      data,
    )
    return response.data
  },
}
