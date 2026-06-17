import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CheckInRecordResponse } from '../services/checkin.service'
import { checkInService } from '../services/checkin.service'
import type {
  CheckInRecordInput,
  CheckInScanInput,
} from '../schemas/checkin.schema'

export const useCheckInsQuery = () => {
  return useQuery<CheckInRecordResponse[]>({
    queryKey: ['checkins'],
    queryFn: checkInService.findAll,
  })
}

export const useCheckInQuery = (id: number) => {
  return useQuery<CheckInRecordResponse>({
    queryKey: ['checkins', id],
    queryFn: () => checkInService.findById(id),
    enabled: !!id,
  })
}

export const useCreateCheckInMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CheckInRecordInput) => checkInService.save(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkins'] })
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
}

export const useDeleteCheckInMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => checkInService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkins'] })
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
}

export const useScanCheckInMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CheckInScanInput) => checkInService.processScan(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkins'] })
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['activities'] })
    },
  })
}
