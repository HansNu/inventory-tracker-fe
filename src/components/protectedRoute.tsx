import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { navConstants } from '../constants'

interface Props {
    children: React.ReactNode
    adminOnly?: boolean
}

// Signed-out users go to the login page and come back to where they were headed.
// Non-admins are turned away from admin screens here for the sake of a sensible
// UI; the API refuses them regardless.
const ProtectedRoute: React.FC<Props> = ({ children, adminOnly = false }) => {
    const { isAuthenticated, isAdmin } = useAuth()
    const location = useLocation()

    if (!isAuthenticated) return <Navigate to={navConstants.login} replace state={{ from: location }} />
    if (adminOnly && !isAdmin) return <Navigate to={navConstants.home} replace />
    return <>{children}</>
}

export default ProtectedRoute
