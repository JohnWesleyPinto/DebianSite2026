import { api, fetchBlob } from '../../../lib/api'
import type { TicketInput, TicketCategoryInput } from '../schemas/ticket.schema'
import type { User } from '../../auth/store/authStore'
import type { EventResponse } from '../../events/services/event.service'

export interface TicketCategoryResponse {
  id: number
  event: EventResponse
  name: string
  price: number
  maxCapacity: number
  soldQuantity: number
  createdAt: string
}

export interface TicketResponse {
  id: number
  ticketCode: string
  ticketCategory: TicketCategoryResponse
  participant: User
  status: 'ISSUED' | 'USED' | 'USED_OUT' | 'CANCELLED' | 'REFUNDED'
  qrCodePayload: string
  purchasedAt: string
  checkedInAt?: string
  checkedOutAt?: string
  wantsShirt?: boolean
  shirtSize?: string
  shirtColor?: string
  shirtReceiptUrl?: string
  donationType?: string | null
}

export const ticketService = {
  findAllTickets: async (search?: string): Promise<TicketResponse[]> => {
    const response = await api.get<TicketResponse[]>('/tickets', {
      params: search ? { search } : undefined,
    })
    return response.data
  },

  findTicketById: async (id: number): Promise<TicketResponse> => {
    const response = await api.get<TicketResponse>(`/tickets/${id}`)
    return response.data
  },

  saveTicket: async (data: TicketInput): Promise<TicketResponse> => {
    const response = await api.post<TicketResponse>('/tickets', data)
    return response.data
  },

  updateTicket: async (
    id: number,
    data: TicketInput,
  ): Promise<TicketResponse> => {
    const response = await api.put<TicketResponse>(`/tickets/${id}`, data)
    return response.data
  },

  deleteTicketById: async (id: number): Promise<void> => {
    await api.delete(`/tickets/${id}`)
  },

  unsubscribeFromEvent: async (id: number): Promise<void> => {
    await api.delete(`/tickets/${id}/unsubscribe`)
  },

  findAllCategories: async (search?: string): Promise<TicketCategoryResponse[]> => {
    const response = await api.get<TicketCategoryResponse[]>(
      '/tickets/categories',
      {
        params: search ? { search } : undefined,
      }
    )
    return response.data
  },

  saveCategory: async (
    data: TicketCategoryInput,
  ): Promise<TicketCategoryResponse> => {
    const response = await api.post<TicketCategoryResponse>(
      '/tickets/categories',
      data,
    )
    return response.data
  },

  updateCategory: async (
    id: number,
    data: TicketCategoryInput,
  ): Promise<TicketCategoryResponse> => {
    const response = await api.put<TicketCategoryResponse>(
      `/tickets/categories/${id}`,
      data,
    )
    return response.data
  },

  deleteCategoryById: async (id: number): Promise<void> => {
    await api.delete(`/tickets/categories/${id}`)
  },

  downloadTicketPdf: async (id: number): Promise<Blob> => {
    return fetchBlob(`/tickets/${id}/pdf`)
  },

  downloadTicketQrCode: async (id: number): Promise<Blob> => {
    return fetchBlob(`/tickets/${id}/qrcode`)
  },

  orderShirt: async (
    id: number,
    shirtSize: string,
    shirtColor: string,
  ): Promise<TicketResponse> => {
    const formData = new FormData()
    formData.append('shirtSize', shirtSize)
    formData.append('shirtColor', shirtColor)
    const response = await api.post<TicketResponse>(`/tickets/${id}/shirt`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
}
