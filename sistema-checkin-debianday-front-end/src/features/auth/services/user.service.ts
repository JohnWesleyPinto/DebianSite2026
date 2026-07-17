import { api } from '../../../lib/api'
import type { User } from '../store/authStore'

export const userService = {
  getAllUsers: async (search?: string): Promise<User[]> => {
    const response = await api.get<User[]>('/users', {
      params: search ? { search } : undefined,
    })
    return response.data
  },

  getUserById: async (id: number): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`)
    return response.data
  },

  createUser: async (data: Partial<User> & { password?: string }): Promise<User> => {
    const { password, ...userData } = data
    const response = await api.post<User>('/users', {
      ...userData,
      passwordHash: password,
    })
    return response.data
  },

  updateUser: async (id: number, data: Partial<User> & { password?: string }): Promise<User> => {
    const response = await api.put<User>(`/users/${id}`, data)
    return response.data
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`)
  },
}
