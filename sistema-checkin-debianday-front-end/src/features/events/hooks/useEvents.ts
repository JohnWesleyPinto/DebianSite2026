import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { EventResponse } from '../services/event.service'
import { eventService } from '../services/event.service'
import type { EventInput } from '../schemas/event.schema'

export const useEventsQuery = (search?: string) => {
  return useQuery<EventResponse[]>({
    queryKey: ['events', search],
    queryFn: () => eventService.findAll(search),
  })
}

export const useEventQuery = (id: number) => {
  return useQuery<EventResponse>({
    queryKey: ['events', id],
    queryFn: () => eventService.findById(id),
    enabled: !!id,
  })
}

export const useCreateEventMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: EventInput) => eventService.save(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
  })
}

export const useUpdateEventMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: EventInput }) =>
      eventService.update(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
      queryClient.invalidateQueries({ queryKey: ['events', data.id] })
    },
  })
}

export const useDeleteEventMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => eventService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
  })
}

export const useDownloadEventQrCode = () => {
  return useMutation({
    mutationFn: (id: number) => eventService.downloadSelfCheckInQrCode(id),
    onSuccess: (blob, id) => {
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `evento-${id}-auto-checkin.png`
      link.click()
      URL.revokeObjectURL(url)
    },
  })
}

export const useSelfCheckInMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (eventId: number) => eventService.selfCheckIn(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['checkins'] })
    },
  })
}

export const useRegisterToEventMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      eventId,
      donationType,
      emergencyPhone,
      professionalStatus,
      company,
      sigaa,
    }: {
      eventId: number
      donationType: string
      emergencyPhone?: string | null
      professionalStatus?: string | null
      company?: string | null
      sigaa?: boolean | null
    }) =>
      eventService.registerUserToEvent(
        eventId,
        donationType,
        emergencyPhone,
        professionalStatus,
        company,
        sigaa,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
  })
}
