import type { MealType, SuggestionStatus } from '../data/content'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export interface PublicSuggestion {
  id: number
  name: string
  meal: MealType
  dish: string
  details: string
  votes: number
  status: SuggestionStatus
  createdAt: string
}

export interface AdminSuggestion {
  id: number
  customerName: string
  phone: string
  mealType: MealType
  dishName: string
  details: string
  votes: number
  status: SuggestionStatus
  createdAt: string
}

export interface PublicFeedback {
  id: number
  name: string
  rating: number
  category: string
  comment: string
  createdAt: string
}

export interface AdminFeedback {
  id: number
  customerName: string
  phone: string
  rating: number
  category: string
  comment: string
  createdAt: string
}

export interface AdminSummary {
  totalSuggestions: number
  totalVotes: number
  totalFeedback: number
  averageRating: number | null
  mealCounts: Record<string, number>
  suggestions: AdminSuggestion[]
  feedback: AdminFeedback[]
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = typeof data?.error === 'string' ? data.error : 'Kuch galat ho gaya. Dobara try kijiye.'
    throw new Error(message)
  }
  return data as T
}

export function fetchSuggestions(meal?: MealType) {
  const query = meal ? `?meal=${meal}` : ''
  return request<PublicSuggestion[]>(`/api/suggestions${query}`)
}

export function createSuggestion(payload: {
  name: string
  phone: string
  meal: MealType
  dish: string
  details: string
}) {
  return request<PublicSuggestion>('/api/suggestions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function voteSuggestion(id: number) {
  return request<PublicSuggestion>(`/api/suggestions/${id}/vote`, {
    method: 'POST',
  })
}

export function fetchRecentFeedback() {
  return request<PublicFeedback[]>('/api/feedback')
}

export function createFeedback(payload: {
  name: string
  phone: string
  rating: number
  category: string
  comment: string
}) {
  return request<PublicFeedback>('/api/feedback', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function fetchAdminSession() {
  return request<{ configured: boolean; authenticated: boolean }>('/api/admin/session')
}

export function adminLogin(password: string) {
  return request<{ ok: boolean }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
}

export function adminLogout() {
  return request<{ ok: boolean }>('/api/admin/logout', {
    method: 'POST',
  })
}

export function fetchAdminSummary() {
  return request<AdminSummary>('/api/admin/summary')
}

export function updateSuggestionStatus(id: number, status: SuggestionStatus) {
  return request<AdminSuggestion>(`/api/admin/suggestions/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function deleteSuggestion(id: number) {
  return request<{ ok: boolean }>(`/api/admin/suggestions/${id}`, {
    method: 'DELETE',
  })
}

export function deleteFeedback(id: number) {
  return request<{ ok: boolean }>(`/api/admin/feedback/${id}`, {
    method: 'DELETE',
  })
}
