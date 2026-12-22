import type { AuthUser } from '../models/user'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

// Fired when the API rejects our token. The auth provider listens for it, so
// the HTTP layer can end a session without importing React.
export const SESSION_EXPIRED_EVENT = 'auth:expired'

export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
}

export function saveSession(token: string, user: AuthUser): void {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession(): void {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
}

// Reads the exp claim without verifying the signature. That is fine here: it is
// only used to avoid showing a signed-in UI for a token that is already dead.
// The server still verifies every request.
export function isTokenExpired(token: string, nowMs: number = Date.now()): boolean {
    try {
        const payload = token.split('.')[1]
        const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
        return typeof json.exp === 'number' ? json.exp * 1000 <= nowMs : false
    } catch {
        return true // not a token we can read, so not one worth keeping
    }
}

export function loadSession(): { token: string; user: AuthUser } | null {
    const token = getToken()
    const stored = localStorage.getItem(USER_KEY)
    if (!token || !stored) return null

    try {
        if (isTokenExpired(token)) throw new Error('expired')
        return { token, user: JSON.parse(stored) as AuthUser }
    } catch {
        clearSession()
        return null
    }
}
