import { create } from 'zustand'
import { persist } from 'zustand/middleware'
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
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  setAuth: (accessToken: string, refreshToken: string, user: User) => void
  updateTokens: (accessToken: string, refreshToken: string) => void
  setUser: (user: User) => void
  clearAuth: () => void
}

export function getRoleFromToken(token: string): string | undefined {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    const payload = JSON.parse(jsonPayload)
    if (payload.role) {
      return payload.role
    }
    if (payload.roles && payload.roles.length > 0) {
      const rawRole = payload.roles[0]
      return rawRole.replace(/^ROLE_/, '')
    }
    if (payload.perfil) {
      return payload.perfil
    }
    return undefined
  } catch (error) {
    console.error('Failed to decode JWT role:', error)
    return undefined
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (accessToken, refreshToken, user) => {
        const role = getRoleFromToken(accessToken)
        set({
          accessToken,
          refreshToken,
          user: { ...user, role: role || user.role },
          isAuthenticated: true,
        })
      },

      updateTokens: (accessToken, refreshToken) => {
        const role = getRoleFromToken(accessToken)
        set((state) => ({
          accessToken,
          refreshToken,
          user: state.user ? { ...state.user, role: role || state.user.role } : null,
        }))
      },

      setUser: (user) =>
        set((state) => {
          const role = state.accessToken ? getRoleFromToken(state.accessToken) : undefined
          return {
            user: { ...user, role: role || user.role },
          }
        }),

      clearAuth: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'debianday-auth-storage',
    },
  ),
)
