import axios from 'axios'
import { clearSession, getToken, SESSION_EXPIRED_EVENT } from '../auth/session'

// Relative by default, so in development the Vite proxy (vite.config.ts)
// forwards /api to the backend and the browser sees a single origin: no CORS.
// Set VITE_API_BASE_URL to an absolute URL to talk to a deployed API instead.
const baseURL: string = import.meta.env.VITE_API_BASE_URL ?? '/api'

// The one HTTP client. Every module under api/ goes through it, so the token and
// the expired-session handling are defined exactly once.
const http = axios.create({ baseURL, timeout: 15_000 })

http.interceptors.request.use((config) => {
    const token = getToken()
    if (token) config.headers.set('Authorization', `Bearer ${token}`)
    return config
})

http.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        // A 401 from /auth/* is just "wrong password"; anywhere else it means the
        // token we hold is no longer good.
        if (
            axios.isAxiosError(error) &&
            error.response?.status === 401 &&
            !error.config?.url?.startsWith('/auth/')
        ) {
            clearSession()
            window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
        }
        return Promise.reject(error)
    },
)

export default http
