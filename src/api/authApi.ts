import http from './http'
import type { AuthUser } from '../models/user'

export interface AuthResponse {
    token: string
    user: AuthUser
}

export async function login(username: string, password: string): Promise<AuthResponse> {
    const res = await http.post<AuthResponse>('/auth/login', { username, password })
    return res.data
}

export async function register(
    name: string,
    categoryGroup: string,
    username: string,
    password: string,
): Promise<AuthResponse> {
    const res = await http.post<AuthResponse>('/auth/register', { name, categoryGroup, username, password })
    return res.data
}
