import { create } from 'zustand'
import type { EducationLevel } from '../education'

export interface User {
  id: number
  name: string
  email: string
  role?: string
  selfRegistered?: boolean
  createdAt: string
  contato: string
  telefone: string
  cpf: string
  cidade: string
  idade?: number
  escolaridade?: EducationLevel
  college?: string
  company?: string
  sigaa?: boolean
  lgpdAccepted?: boolean
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  setAuth: (user: User) => void
  setUser: (user: User) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isAuthenticated: false,

  setAuth: (user) => set({ user, isAuthenticated: true }),

  setUser: (user) => set({ user, isAuthenticated: true }),

  clearAuth: () => set({ user: null, isAuthenticated: false }),
}))
