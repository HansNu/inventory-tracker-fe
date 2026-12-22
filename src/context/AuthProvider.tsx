import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { ADMIN_GROUP } from '../constants'
import { clearSession, loadSession, saveSession, SESSION_EXPIRED_EVENT } from '../auth/session'
import type { AuthUser } from '../models/user'

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // loadSession drops a stored token that has already expired, so a stale tab
    // opens on the login page rather than on a screen that fails to load.
    const [user, setUser] = useState<AuthUser | null>(() => loadSession()?.user ?? null)

    const login = useCallback((token: string, next: AuthUser) => {
        saveSession(token, next)
        setUser(next)
    }, [])

    const logout = useCallback(() => {
        clearSession()
        setUser(null)
    }, [])

    useEffect(() => {
        // The HTTP layer saw a 401: the token is dead, end the session.
        const onExpired = () => setUser(null)
        // Another tab logged in or out: follow it.
        const onStorage = (e: StorageEvent) => {
            if (e.key === null || e.key === 'token' || e.key === 'user') {
                setUser(loadSession()?.user ?? null)
            }
        }
        window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
        window.addEventListener('storage', onStorage)
        return () => {
            window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
            window.removeEventListener('storage', onStorage)
        }
    }, [])

    const value = useMemo(
        () => ({
            user,
            isAuthenticated: user !== null,
            isAdmin: user?.categoryGroup === ADMIN_GROUP,
            login,
            logout,
        }),
        [user, login, logout],
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
