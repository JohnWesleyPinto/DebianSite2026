import { api } from '../../../lib/api'
import type { LoginInput, RegisterInput } from '../schemas/auth.schema'
import type { User } from '../store/authStore'

export interface LoginResponse {
  id: number
  email: string
  name: string
}

export const authService = {
  login: async (data: LoginInput): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', data, {
      skipAuth: true,
    })
    return response.data
  },

  register: async (data: RegisterInput): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/register', data, {
      skipAuth: true,
    })
    return response.data
  },

  getMe: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me')
    return response.data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout', {}, { skipAuth: true })
  },
}
