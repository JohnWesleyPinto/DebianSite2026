import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  TicketResponse,
  TicketCategoryResponse,
} from '../services/ticket.service'
import { ticketService } from '../services/ticket.service'
import type { TicketInput, TicketCategoryInput } from '../schemas/ticket.schema'

export const useTicketsQuery = (search?: string) => {
  return useQuery<TicketResponse[]>({
    queryKey: ['tickets', search],
    queryFn: () => ticketService.findAllTickets(search),
  })
}

export const useTicketQuery = (id: number) => {
  return useQuery<TicketResponse>({
    queryKey: ['tickets', id],
    queryFn: () => ticketService.findTicketById(id),
    enabled: !!id,
  })
}

export const useCreateTicketMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: TicketInput) => ticketService.saveTicket(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
}

export const useUpdateTicketMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: TicketInput }) =>
      ticketService.updateTicket(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['tickets', data.id] })
    },
  })
}

export const useDeleteTicketMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => ticketService.deleteTicketById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['ticket-categories'] })
      queryClient.invalidateQueries({ queryKey: ['activity-registrations'] })
      queryClient.invalidateQueries({ queryKey: ['checkins'] })
    },
  })
}

export const useUnsubscribeFromEventMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => ticketService.unsubscribeFromEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['events'] })
      queryClient.invalidateQueries({ queryKey: ['activity-registrations'] })
    },
  })
}

export const useCategoriesQuery = (search?: string) => {
  return useQuery<TicketCategoryResponse[]>({
    queryKey: ['ticket-categories', search],
    queryFn: () => ticketService.findAllCategories(search),
  })
}

export const useCreateCategoryMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: TicketCategoryInput) => ticketService.saveCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticket-categories'] })
    },
  })
}

export const useUpdateCategoryMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: TicketCategoryInput }) =>
      ticketService.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticket-categories'] })
    },
  })
}

export const useDeleteCategoryMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => ticketService.deleteCategoryById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticket-categories'] })
    },
  })
}

export const useDownloadTicketPdf = () => {
  return useMutation({
    mutationFn: (id: number) => ticketService.downloadTicketPdf(id),
    onSuccess: (blob, id) => {
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `ticket-${id}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    },
  })
}

export const useDownloadTicketQrCode = () => {
  return useMutation({
    mutationFn: (id: number) => ticketService.downloadTicketQrCode(id),
    onSuccess: (blob, id) => {
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `ticket-${id}-qrcode.png`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    },
  })
}

export const useOrderShirtMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, shirtSize, shirtColor }: { id: number; shirtSize: string; shirtColor: string }) =>
      ticketService.orderShirt(id, shirtSize, shirtColor),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['tickets', data.id] })
    },
  })
}
