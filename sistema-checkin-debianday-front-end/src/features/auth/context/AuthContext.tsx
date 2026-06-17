import React, { createContext, useContext, useEffect, useState } from 'react'
import type { User } from '../store/authStore'
import { useAuthStore } from '../store/authStore'
import { api } from '../../../lib/api'

interface AuthContextType {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    setUser,
    clearAuth,
  } = useAuthStore()
  const [isLoading, setIsLoading] = useState(true)

  const refreshUser = async () => {
    try {
      const response = await api.get<User>('/auth/me')
      setUser(response.data)
    } catch (error) {
      console.error('Failed to fetch user details:', error)
      clearAuth()
    }
  }

  useEffect(() => {
    const initializeAuth = async () => {
      if (accessToken) {
        await refreshUser()
      }
      setIsLoading(false)
    }

    initializeAuth()
  }, []) // run once on mount

  const logout = () => {
    clearAuth()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        isAuthenticated,
        isLoading,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
