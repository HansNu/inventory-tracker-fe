import { createContext } from 'react'
import type { AuthUser } from '../models/user'

export interface AuthContextType {
    user: AuthUser | null
    isAuthenticated: boolean
    isAdmin: boolean
    login: (token: string, user: AuthUser) => void
    logout: () => void
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)
