import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authService } from '../services/auth.service'
import { useAuthStore } from '../store/authStore'
import type { LoginInput, RegisterInput } from '../schemas/auth.schema'

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: LoginInput) => {
      await authService.login(data)
      return authService.getMe()
    },
    onSuccess: async (user) => {
      setAuth(user)
      queryClient.invalidateQueries({ queryKey: ['auth-me'] })
    },
  })
}

export const useRegister = () => {
  const setAuth = useAuthStore((state) => state.setAuth)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: RegisterInput) => {
      await authService.register(data)
      return authService.getMe()
    },
    onSuccess: (user) => {
      setAuth(user)
      queryClient.invalidateQueries({ queryKey: ['auth-me'] })
    },
  })
}

export const useMeQuery = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const setUser = useAuthStore((state) => state.setUser)

  return useQuery({
    queryKey: ['auth-me'],
    queryFn: async () => {
      const user = await authService.getMe()
      setUser(user)
      return user
    },
    enabled: isAuthenticated,
  })
}
