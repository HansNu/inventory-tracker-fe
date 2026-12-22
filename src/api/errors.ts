import axios from 'axios'

export function errorStatus(err: unknown): number | undefined {
    return axios.isAxiosError(err) ? err.response?.status : undefined
}

// Turns whatever a request threw into a sentence for the user. The API answers
// failures with {"error": "..."}; use that when it is there, say something
// useful when the server was unreachable, and fall back to the caller's wording.
export function getErrorMessage(err: unknown, fallback: string): string {
    if (axios.isAxiosError(err)) {
        const body: unknown = err.response?.data
        if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string' && body.error) {
            return body.error.charAt(0).toUpperCase() + body.error.slice(1)
        }
        if (!err.response) return 'Cannot reach the server. Check your connection and try again.'
    }
    return fallback
}

export function isCancelled(err: unknown): boolean {
    return axios.isCancel(err)
}
