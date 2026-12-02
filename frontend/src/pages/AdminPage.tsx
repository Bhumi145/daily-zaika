import { useCallback, useEffect, useState } from 'react'
import { Check, Lock, LogOut, Trash2, X } from 'lucide-react'
import {
  adminLogin,
  adminLogout,
  deleteFeedback,
  deleteSuggestion,
  fetchAdminSession,
  fetchAdminSummary,
  updateFeedbackStatus,
  updateSuggestionStatus,
  type AdminSummary,
} from '../api/client'
import { mealShortLabels, type FeedbackStatus, type SuggestionStatus } from '../data/content'

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

const feedbackStatusLabel: Record<FeedbackStatus, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

export function AdminPage() {
  const [checking, setChecking] = useState(true)
  const [configured, setConfigured] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)

  const [summary, setSummary] = useState<AdminSummary | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const loadDashboard = useCallback(async () => {
    setLoadError(null)
    try {
      const data = await fetchAdminSummary()
      setSummary(data)
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load dashboard.')
    }
  }, [])

  useEffect(() => {
    fetchAdminSession()
      .then((res) => {
        setConfigured(res.configured)
        setAuthenticated(res.authenticated)
        if (res.authenticated) {
          void loadDashboard()
        }
      })
      .catch(() => setLoadError('Unable to reach the server. Please try again.'))
      .finally(() => setChecking(false))
  }, [loadDashboard])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoggingIn(true)
    setLoginError(null)
    try {
      await adminLogin(password)
      setPassword('')
      setAuthenticated(true)
      await loadDashboard()
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setLoggingIn(false)
    }
  }

  async function handleLogout() {
    await adminLogout()
    setAuthenticated(false)
    setSummary(null)
  }

  async function handleStatusChange(id: number, status: SuggestionStatus) {
    await updateSuggestionStatus(id, status)
    await loadDashboard()
  }

  async function handleDeleteSuggestion(id: number) {
    await deleteSuggestion(id)
    await loadDashboard()
  }

  async function handleFeedbackStatus(id: number, status: FeedbackStatus) {
    await updateFeedbackStatus(id, status)
    await loadDashboard()
  }

  async function handleDeleteFeedback(id: number) {
    await deleteFeedback(id)
    await loadDashboard()
  }

  if (checking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-[#5a5544]">
        Checking admin session...
      </div>
    )
  }

  if (!authenticated) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col px-4 py-14">
        {!configured && (
          <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
            Admin access is not configured on the server yet.
          </div>
        )}
        <form onSubmit={handleLogin} className="rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#2f6b3a]">
            <Lock className="h-5 w-5" />
            <h1 className="text-xl font-extrabold">Admin Login</h1>
          </div>
          <p className="mt-1 text-xs text-[#5a5544]">
            Sign in to manage dish suggestions and customer reviews.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-sm font-semibold text-[#3d3a2e]">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
              />
            </div>

            {loginError && (
              <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2 text-sm text-red-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-[#2f6b3a] py-2.5 text-sm font-bold text-white transition hover:bg-[#25572f] disabled:opacity-60"
            >
              {loggingIn ? 'Checking...' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#2f6b3a]">Daily Zaika Admin</h1>
          <p className="text-sm text-[#5a5544]">Manage all suggestions and customer feedback</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfd3bc] bg-white px-4 py-2 text-sm font-semibold text-[#3d3a2e] hover:bg-[#f5ebd6]"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      {loadError && <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}

      {summary && (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-[#5a5544]">Total Suggestions</p>
              <p className="mt-1 text-3xl font-extrabold text-[#2f6b3a]">{summary.totalSuggestions}</p>
              <p className="mt-1 text-xs text-[#5a5544]">
                B: {summary.mealCounts.BREAKFAST ?? 0} • L: {summary.mealCounts.LUNCH ?? 0} • D:{' '}
                {summary.mealCounts.DINNER ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-[#5a5544]">Total Dish Votes</p>
              <p className="mt-1 text-3xl font-extrabold text-[#c2410c]">{summary.totalVotes}</p>
            </div>
            <div className="rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-[#5a5544]">Feedback Entries</p>
              <p className="mt-1 text-3xl font-extrabold text-[#2f6b3a]">{summary.totalFeedback}</p>
            </div>
            <div className="rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-[#5a5544]">Average Rating</p>
              <p className="mt-1 text-3xl font-extrabold text-[#d97706]">
                {summary.averageRating !== null ? `${summary.averageRating} / 5` : '—'}
              </p>
            </div>
          </div>

          <section className="mb-10">
            <h2 className="mb-3 text-xl font-bold text-[#2a2a20]">All Dish Suggestions</h2>
            {summary.suggestions.length === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-sm text-[#5a5544]">No suggestions yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#e8dcc4] bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#f3ead6] text-xs uppercase text-[#3d3a2e]">
                    <tr>
                      <th className="p-3">When</th>
                      <th className="p-3">Meal</th>
                      <th className="p-3">Dish & Details</th>
                      <th className="p-3">Votes</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.suggestions.map((s) => (
                      <tr key={s.id} className="border-t border-[#efe6d2] align-top">
                        <td className="whitespace-nowrap p-3 text-xs text-[#5a5544]">{formatDate(s.createdAt)}</td>
                        <td className="p-3 font-semibold">{mealShortLabels[s.mealType]}</td>
                        <td className="p-3">
                          <p className="font-bold text-[#2a2a20]">{s.dishName}</p>
                          {s.details && <p className="text-xs text-[#5a5544]">{s.details}</p>}
                        </td>
                        <td className="p-3 font-bold text-[#2f6b3a]">{s.votes}</td>
                        <td className="p-3">
                          <p className="font-medium">{s.customerName}</p>
                          <p className="text-xs text-[#5a5544]">{s.phone || '—'}</p>
                        </td>
                        <td className="p-3">
                          <select
                            value={s.status}
                            onChange={(e) => handleStatusChange(s.id, e.target.value as SuggestionStatus)}
                            className="rounded-lg border border-[#dfd3bc] bg-[#fdfaf3] px-2 py-1 text-xs font-semibold"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="PLANNED">Planned</option>
                            <option value="ADDED">Added to Menu</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => handleDeleteSuggestion(s.id)}
                            title="Delete"
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#2a2a20]">All Reviews & Feedback</h2>
            {summary.feedback.length === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-sm text-[#5a5544]">No feedback yet.</p>
            ) : (
              <div className="space-y-3">
                {summary.feedback.map((f) => {
                  const status = (f.status ?? 'PENDING') as FeedbackStatus
                  return (
                    <div
                      key={f.id}
                      className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#e8dcc4] bg-white p-4 shadow-sm"
                    >
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-bold">{f.customerName}</span>
                          {f.phone && <span className="text-xs text-[#5a5544]">({f.phone})</span>}
                          <span className="rounded-xl bg-[#e6f3e8] px-2.5 py-0.5 text-xs font-semibold text-[#2f6b3a]">
                            {f.category}
                          </span>
                          <span className="text-xs text-[#d97706]">
                            {'★'.repeat(f.rating)}
                            {'☆'.repeat(5 - f.rating)}
                          </span>
                          <span
                            className={`rounded-xl px-2.5 py-0.5 text-xs font-semibold ${
                              status === 'APPROVED'
                                ? 'bg-green-50 text-green-800'
                                : status === 'REJECTED'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {feedbackStatusLabel[status]}
                          </span>
                          <span className="text-xs text-[#5a5544]">{formatDate(f.createdAt)}</span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-[#2a2a20]">{f.comment}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {status !== 'APPROVED' && (
                          <button
                            type="button"
                            onClick={() => handleFeedbackStatus(f.id, 'APPROVED')}
                            title="Approve"
                            className="rounded-lg p-1.5 text-[#2f6b3a] hover:bg-green-50"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        {status !== 'REJECTED' && (
                          <button
                            type="button"
                            onClick={() => handleFeedbackStatus(f.id, 'REJECTED')}
                            title="Reject"
                            className="rounded-lg p-1.5 text-amber-700 hover:bg-amber-50"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteFeedback(f.id)}
                          title="Delete"
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
