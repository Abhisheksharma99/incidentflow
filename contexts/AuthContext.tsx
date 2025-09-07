"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { users } from "@/data/users"
import type { User, UserRole, UserPermissions } from "@/types/user"
import { DEFAULT_PERMISSIONS } from "@/types/user"

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  switchRole: (role: UserRole) => void
  hasPermission: (permission: keyof UserPermissions) => boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const foundUser = users.find(u => u.username === username)
    if (foundUser) {
      const updatedUser = { ...foundUser, lastLogin: new Date().toISOString() }
      setUser(updatedUser)
      localStorage.setItem("currentUser", JSON.stringify(updatedUser))
      setIsLoading(false)
      return true
    }
    
    setIsLoading(false)
    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("currentUser")
  }

  const switchRole = (role: UserRole) => {
    if (user) {
      const updatedUser = { ...user, role }
      setUser(updatedUser)
      localStorage.setItem("currentUser", JSON.stringify(updatedUser))
    }
  }

  const hasPermission = (permission: keyof UserPermissions): boolean => {
    if (!user) return false
    return DEFAULT_PERMISSIONS[user.role][permission]
  }

  const contextValue = {
    user,
    login,
    logout,
    switchRole,
    hasPermission,
    isLoading,
  }

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}