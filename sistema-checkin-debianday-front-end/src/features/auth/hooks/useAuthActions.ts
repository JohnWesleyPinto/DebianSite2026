import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authService } from '../services/auth.service'
import { useAuthStore } from '../store/authStore'
import type { LoginInput, RegisterInput } from '../schemas/auth.schema'

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: LoginInput) => {
      return authService.login(data)
    },
    onSuccess: async (data) => {
      // Sync auth state locally
      // We don't have the full User yet in the response, but we have id, email, name.
      // We can create a placeholder user object, or let the AuthProvider's useEffect fetch me immediately.
      setAuth(data.token, data.refreshToken, {
        id: data.id,
        name: data.name,
        email: data.email,
        createdAt: '',
        contato: '',
        telefone: '',
        cpf: '',
        cidade: '',
      })
      // Invalidate queries to trigger re-fetch of current user profile
      queryClient.invalidateQueries({ queryKey: ['auth-me'] })
    },
  })
}

export const useRegister = () => {
  const setAuth = useAuthStore((state) => state.setAuth)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: RegisterInput) => {
      return authService.register(data)
    },
    onSuccess: (data) => {
      setAuth(data.token, data.refreshToken, {
        id: data.id,
        name: data.name,
        email: data.email,
        createdAt: '',
        contato: '',
        telefone: '',
        cpf: '',
        cidade: '',
      })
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
