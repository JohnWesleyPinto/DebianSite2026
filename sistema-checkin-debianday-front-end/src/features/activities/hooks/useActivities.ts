import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  ActivityResponse,
  ActivityRegistrationResponse,
} from '../services/activity.service'
import { activityService } from '../services/activity.service'
import type {
  ActivityInput,
  ActivityRegistrationInput,
} from '../schemas/activity.schema'

export const useActivitiesQuery = (search?: string) => {
  return useQuery<ActivityResponse[]>({
    queryKey: ['activities', search],
    queryFn: () => activityService.findAllActivities(search),
  })
}

export const useActivityQuery = (id: number) => {
  return useQuery<ActivityResponse>({
    queryKey: ['activities', id],
    queryFn: () => activityService.findActivityById(id),
    enabled: !!id,
  })
}

export const useCreateActivityMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: ActivityInput) => activityService.saveActivity(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] })
    },
  })
}

export const useUpdateActivityMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActivityInput }) =>
      activityService.updateActivity(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['activities'] })
      queryClient.invalidateQueries({ queryKey: ['activities', data.id] })
    },
  })
}

export const useDeleteActivityMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => activityService.deleteActivityById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] })
    },
  })
}

export const useDownloadActivityQrCode = () => {
  return useMutation({
    mutationFn: (id: number) => activityService.getActivityQrCode(id),
    onSuccess: (blob, id) => {
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `activity-${id}-qrcode.png`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    },
  })
}

export const useSelfActivityCheckInMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (activityId: number) => activityService.selfCheckIn(activityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-registrations'] })
      queryClient.invalidateQueries({ queryKey: ['checkins'] })
    },
  })
}

export const useRegistrationsQuery = () => {
  return useQuery<ActivityRegistrationResponse[]>({
    queryKey: ['activity-registrations'],
    queryFn: activityService.findAllRegistrations,
  })
}

export const useRegistrationQuery = (id: number) => {
  return useQuery<ActivityRegistrationResponse>({
    queryKey: ['activity-registrations', id],
    queryFn: () => activityService.findRegistrationById(id),
    enabled: !!id,
  })
}

export const useCreateRegistrationMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: ActivityRegistrationInput) =>
      activityService.saveRegistration(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-registrations'] })
    },
  })
}

export const useUpdateRegistrationMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number
      data: ActivityRegistrationInput
    }) => activityService.updateRegistration(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-registrations'] })
    },
  })
}

export const useDeleteRegistrationMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => activityService.deleteRegistrationById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-registrations'] })
    },
  })
}
