import type { FeedbackStatus, MealType, MenuCategory, SuggestionStatus } from '../data/content'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')
const SUBMITTER_KEY_STORAGE = 'dz_submitter_key'

function createSubmitterKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '')
  }
  return `dz${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
}

/** Stable browser identity used to scope a user's own dish suggestions. */
export function getSubmitterKey(): string {
  try {
    const existing = localStorage.getItem(SUBMITTER_KEY_STORAGE)
    if (existing && /^[A-Za-z0-9_-]{16,64}$/.test(existing)) {
      return existing
    }
    const next = createSubmitterKey()
    localStorage.setItem(SUBMITTER_KEY_STORAGE, next)
    return next
  } catch {
    return createSubmitterKey()
  }
}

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
  status: FeedbackStatus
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

export interface MenuItem {
  id: number
  name: string
  description: string
  category: MenuCategory
  active: boolean
  displayOrder: number
  imageUrl: string
  sourceSuggestionId: number | null
  createdAt: string
  updatedAt: string
}

export type PublicMenu = Record<MenuCategory, MenuItem[]>

export interface MenuItemPayload {
  name: string
  description?: string
  category: MenuCategory
  active?: boolean
  displayOrder?: number
  imageUrl?: string
}

async function request<T>(path: string, init?: RequestInit, withSubmitter = false): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  }
  if (withSubmitter) {
    headers['X-Submitter-Key'] = getSubmitterKey()
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    ...init,
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message =
      typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.'
    throw new Error(message)
  }
  return data as T
}

export function fetchMySuggestions(meal?: MealType) {
  const query = meal ? `?meal=${meal}` : ''
  return request<PublicSuggestion[]>(`/api/suggestions${query}`, undefined, true)
}

export function createSuggestion(payload: {
  name: string
  phone: string
  meal: MealType
  dish: string
  details: string
}) {
  return request<PublicSuggestion>(
    '/api/suggestions',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    true,
  )
}

export function voteSuggestion(id: number) {
  return request<PublicSuggestion>(
    `/api/suggestions/${id}/vote`,
    {
      method: 'POST',
    },
    true,
  )
}

export function fetchApprovedFeedback() {
  return request<PublicFeedback[]>('/api/feedback')
}

export function createFeedback(payload: {
  name: string
  phone: string
  rating: number
  category: string
  comment: string
}) {
  return request<{ ok: boolean; message: string }>('/api/feedback', {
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

export function updateFeedbackStatus(id: number, status: FeedbackStatus) {
  return request<AdminFeedback>(`/api/admin/feedback/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function deleteFeedback(id: number) {
  return request<{ ok: boolean }>(`/api/admin/feedback/${id}`, {
    method: 'DELETE',
  })
}

export function fetchPublicMenu() {
  return request<PublicMenu>('/api/menu')
}

export function fetchAdminMenu() {
  return request<MenuItem[]>('/api/admin/menu')
}

export function createMenuItem(payload: MenuItemPayload) {
  return request<MenuItem>('/api/admin/menu', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateMenuItem(id: number, payload: Required<MenuItemPayload>) {
  return request<MenuItem>(`/api/admin/menu/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function setMenuItemActive(id: number, active: boolean) {
  return request<MenuItem>(`/api/admin/menu/${id}/active`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  })
}

export function deleteMenuItem(id: number) {
  return request<{ ok: boolean }>(`/api/admin/menu/${id}`, {
    method: 'DELETE',
  })
}

export function addSuggestionToMenu(
  suggestionId: number,
  payload: {
    name: string
    category: MenuCategory
    description?: string
    imageUrl?: string
    displayOrder?: number
  },
) {
  return request<MenuItem>(`/api/admin/suggestions/${suggestionId}/add-to-menu`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
