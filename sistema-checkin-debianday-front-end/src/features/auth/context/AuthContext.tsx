import React, { createContext, useContext, useEffect, useState } from 'react'
import type { User } from '../store/authStore'
import { useAuthStore } from '../store/authStore'
import { api } from '../../../lib/api'
import { authService } from '../services/auth.service'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    user,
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
      window.localStorage.removeItem('debianday-auth-storage')
      await refreshUser()
      setIsLoading(false)
    }

    initializeAuth()
  }, []) // run once on mount

  const logout = async () => {
    try {
      await authService.logout()
    } finally {
      clearAuth()
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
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
