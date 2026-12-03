import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Check,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import {
  addSuggestionToMenu,
  adminLogin,
  adminLogout,
  createMenuItem,
  deleteFeedback,
  deleteMenuItem,
  deleteSuggestion,
  fetchAdminMenu,
  fetchAdminSession,
  fetchAdminSummary,
  setMenuItemActive,
  updateFeedbackStatus,
  updateMenuItem,
  updateSuggestionStatus,
  type AdminSummary,
  type MenuItem,
  type MenuItemPayload,
} from '../api/client'
import {
  mealShortLabels,
  menuCategoryLabels,
  type FeedbackStatus,
  type MealType,
  type MenuCategory,
  type SuggestionStatus,
} from '../data/content'

type AdminTab = 'overview' | 'menu' | 'suggestions' | 'reviews'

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

const emptyMenuForm: MenuItemPayload = {
  name: '',
  description: '',
  category: 'BREAKFAST',
  active: true,
  displayOrder: 0,
  imageUrl: '',
}

function mealToMenuCategory(meal: MealType): MenuCategory {
  return meal
}

export function AdminPage() {
  const [checking, setChecking] = useState(true)
  const [configured, setConfigured] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)

  const [tab, setTab] = useState<AdminTab>('overview')
  const [summary, setSummary] = useState<AdminSummary | null>(null)
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const [menuFormOpen, setMenuFormOpen] = useState(false)
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null)
  const [menuForm, setMenuForm] = useState<MenuItemPayload>(emptyMenuForm)
  const [savingMenu, setSavingMenu] = useState(false)

  const [addToMenuSuggestionId, setAddToMenuSuggestionId] = useState<number | null>(null)
  const [addToMenuForm, setAddToMenuForm] = useState({
    name: '',
    category: 'BREAKFAST' as MenuCategory,
    description: '',
    imageUrl: '',
  })
  const [addingToMenu, setAddingToMenu] = useState(false)

  const loadDashboard = useCallback(async () => {
    setLoadError(null)
    try {
      const [summaryData, menuData] = await Promise.all([fetchAdminSummary(), fetchAdminMenu()])
      setSummary(summaryData)
      setMenuItems(menuData)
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

  const pendingReviews = useMemo(
    () => summary?.feedback.filter((f) => (f.status ?? 'PENDING') === 'PENDING').length ?? 0,
    [summary],
  )
  const activeMenuCount = useMemo(() => menuItems.filter((m) => m.active).length, [menuItems])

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
    setMenuItems([])
  }

  function openCreateMenu() {
    setEditingMenu(null)
    setMenuForm({ ...emptyMenuForm, displayOrder: menuItems.length + 1 })
    setMenuFormOpen(true)
    setActionError(null)
  }

  function openEditMenu(item: MenuItem) {
    setEditingMenu(item)
    setMenuForm({
      name: item.name,
      description: item.description,
      category: item.category,
      active: item.active,
      displayOrder: item.displayOrder,
      imageUrl: item.imageUrl,
    })
    setMenuFormOpen(true)
    setActionError(null)
  }

  async function handleSaveMenu(e: React.FormEvent) {
    e.preventDefault()
    setSavingMenu(true)
    setActionError(null)
    try {
      if (editingMenu) {
        await updateMenuItem(editingMenu.id, {
          name: menuForm.name,
          description: menuForm.description ?? '',
          category: menuForm.category,
          active: Boolean(menuForm.active),
          displayOrder: Number(menuForm.displayOrder ?? 0),
          imageUrl: menuForm.imageUrl ?? '',
        })
      } else {
        await createMenuItem(menuForm)
      }
      setMenuFormOpen(false)
      await loadDashboard()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save menu item.')
    } finally {
      setSavingMenu(false)
    }
  }

  async function handleToggleActive(item: MenuItem) {
    setActionError(null)
    try {
      await setMenuItemActive(item.id, !item.active)
      await loadDashboard()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update status.')
    }
  }

  async function handleDeleteMenu(id: number) {
    if (!window.confirm('Delete this menu item permanently?')) return
    setActionError(null)
    try {
      await deleteMenuItem(id)
      await loadDashboard()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete menu item.')
    }
  }

  async function handleStatusChange(id: number, status: SuggestionStatus) {
    setActionError(null)
    try {
      await updateSuggestionStatus(id, status)
      await loadDashboard()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update suggestion.')
    }
  }

  async function handleDeleteSuggestion(id: number) {
    if (!window.confirm('Delete this suggestion?')) return
    setActionError(null)
    try {
      await deleteSuggestion(id)
      await loadDashboard()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete suggestion.')
    }
  }

  function openAddToMenu(suggestion: AdminSummary['suggestions'][number]) {
    setAddToMenuSuggestionId(suggestion.id)
    setAddToMenuForm({
      name: suggestion.dishName,
      category: mealToMenuCategory(suggestion.mealType),
      description: suggestion.details || '',
      imageUrl: '',
    })
    setActionError(null)
  }

  async function handleAddToMenu(e: React.FormEvent) {
    e.preventDefault()
    if (addToMenuSuggestionId == null) return
    setAddingToMenu(true)
    setActionError(null)
    try {
      await addSuggestionToMenu(addToMenuSuggestionId, addToMenuForm)
      setAddToMenuSuggestionId(null)
      await loadDashboard()
      setTab('menu')
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to add suggestion to menu.')
    } finally {
      setAddingToMenu(false)
    }
  }

  async function handleFeedbackStatus(id: number, status: FeedbackStatus) {
    setActionError(null)
    try {
      await updateFeedbackStatus(id, status)
      await loadDashboard()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update review.')
    }
  }

  async function handleDeleteFeedback(id: number) {
    if (!window.confirm('Delete this review?')) return
    setActionError(null)
    try {
      await deleteFeedback(id)
      await loadDashboard()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete review.')
    }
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
            Sign in to manage menu items, dish suggestions, and customer reviews.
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

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'menu', label: 'Menu Management' },
    { id: 'suggestions', label: 'Customer Suggestions' },
    { id: 'reviews', label: 'Customer Reviews' },
  ]

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#2f6b3a]">Daily Zaika Admin</h1>
          <p className="text-sm text-[#5a5544]">Manage menu, suggestions, and customer reviews</p>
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

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === item.id
                ? 'bg-[#2f6b3a] text-white'
                : 'border border-[#dfd3bc] bg-white text-[#3d3a2e] hover:bg-[#f5ebd6]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loadError && <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}
      {actionError && <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{actionError}</p>}

      {summary && tab === 'overview' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-[#5a5544]">Active Menu Items</p>
            <p className="mt-1 text-3xl font-extrabold text-[#2f6b3a]">{activeMenuCount}</p>
            <p className="mt-1 text-xs text-[#5a5544]">{menuItems.length} total in database</p>
          </div>
          <div className="rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-[#5a5544]">Total Suggestions</p>
            <p className="mt-1 text-3xl font-extrabold text-[#2f6b3a]">{summary.totalSuggestions}</p>
            <p className="mt-1 text-xs text-[#5a5544]">
              B: {summary.mealCounts.BREAKFAST ?? 0} • L: {summary.mealCounts.LUNCH ?? 0} • D:{' '}
              {summary.mealCounts.DINNER ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-[#5a5544]">Pending Reviews</p>
            <p className="mt-1 text-3xl font-extrabold text-[#c2410c]">{pendingReviews}</p>
            <p className="mt-1 text-xs text-[#5a5544]">{summary.totalFeedback} total feedback</p>
          </div>
          <div className="rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-[#5a5544]">Approved Avg Rating</p>
            <p className="mt-1 text-3xl font-extrabold text-[#d97706]">
              {summary.averageRating !== null ? `${summary.averageRating} / 5` : '—'}
            </p>
          </div>
        </div>
      )}

      {tab === 'menu' && (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#2a2a20]">Menu Management</h2>
            <button
              type="button"
              onClick={openCreateMenu}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2f6b3a] px-4 py-2 text-sm font-bold text-white hover:bg-[#25572f]"
            >
              <Plus className="h-4 w-4" />
              Add Food Item
            </button>
          </div>

          {menuItems.length === 0 ? (
            <p className="rounded-2xl bg-white p-6 text-sm text-[#5a5544]">No menu items yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#e8dcc4] bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f3ead6] text-xs uppercase text-[#3d3a2e]">
                  <tr>
                    <th className="p-3">Order</th>
                    <th className="p-3">Item</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map((item) => (
                    <tr key={item.id} className="border-t border-[#efe6d2] align-top">
                      <td className="p-3 font-semibold">{item.displayOrder}</td>
                      <td className="p-3">
                        <p className="font-bold text-[#2a2a20]">{item.name}</p>
                        {item.description && <p className="text-xs text-[#5a5544]">{item.description}</p>}
                        {item.sourceSuggestionId && (
                          <p className="mt-1 text-xs font-semibold text-[#2f6b3a]">From suggestion</p>
                        )}
                      </td>
                      <td className="p-3">{menuCategoryLabels[item.category]}</td>
                      <td className="p-3">
                        <span
                          className={`rounded-xl px-2.5 py-0.5 text-xs font-semibold ${
                            item.active ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {item.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditMenu(item)}
                            title="Edit"
                            className="rounded-lg p-1.5 text-[#2f6b3a] hover:bg-green-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(item)}
                            title={item.active ? 'Deactivate' : 'Activate'}
                            className="rounded-lg px-2 py-1 text-xs font-semibold text-[#3d3a2e] hover:bg-[#f5ebd6]"
                          >
                            {item.active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMenu(item.id)}
                            title="Delete"
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {summary && tab === 'suggestions' && (
        <section>
          <h2 className="mb-3 text-xl font-bold text-[#2a2a20]">Customer Suggestions</h2>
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
                        {s.status === 'ADDED' ? (
                          <span className="rounded-xl bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                            Added to Menu
                          </span>
                        ) : (
                          <select
                            value={s.status}
                            onChange={(e) => handleStatusChange(s.id, e.target.value as SuggestionStatus)}
                            className="rounded-lg border border-[#dfd3bc] bg-[#fdfaf3] px-2 py-1 text-xs font-semibold"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="PLANNED">Planned</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-1">
                          {s.status !== 'ADDED' && s.status !== 'REJECTED' && (
                            <button
                              type="button"
                              onClick={() => openAddToMenu(s)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#2f6b3a] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#25572f]"
                            >
                              <UtensilsCrossed className="h-3.5 w-3.5" />
                              Add to Menu
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteSuggestion(s.id)}
                            title="Delete"
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {summary && tab === 'reviews' && (
        <section>
          <h2 className="mb-3 text-xl font-bold text-[#2a2a20]">Customer Reviews</h2>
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
      )}

      {menuFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSaveMenu}
            className="w-full max-w-lg rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-[#2a2a20]">
              {editingMenu ? 'Edit Menu Item' : 'Add Menu Item'}
            </h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-semibold">Food name *</label>
                <input
                  required
                  value={menuForm.name}
                  onChange={(e) => setMenuForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">Description</label>
                <textarea
                  value={menuForm.description}
                  onChange={(e) => setMenuForm((prev) => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="mt-1 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold">Category *</label>
                  <select
                    value={menuForm.category}
                    onChange={(e) =>
                      setMenuForm((prev) => ({ ...prev, category: e.target.value as MenuCategory }))
                    }
                    className="mt-1 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3 py-2 text-sm"
                  >
                    {(Object.keys(menuCategoryLabels) as MenuCategory[]).map((key) => (
                      <option key={key} value={key}>
                        {menuCategoryLabels[key]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold">Display order</label>
                  <input
                    type="number"
                    value={menuForm.displayOrder ?? 0}
                    onChange={(e) =>
                      setMenuForm((prev) => ({ ...prev, displayOrder: Number(e.target.value) }))
                    }
                    className="mt-1 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold">Image URL (optional)</label>
                <input
                  value={menuForm.imageUrl}
                  onChange={(e) => setMenuForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(menuForm.active)}
                  onChange={(e) => setMenuForm((prev) => ({ ...prev, active: e.target.checked }))}
                />
                Active (visible on public menu)
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMenuFormOpen(false)}
                className="rounded-xl border border-[#dfd3bc] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingMenu}
                className="rounded-xl bg-[#2f6b3a] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {savingMenu ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {addToMenuSuggestionId != null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleAddToMenu}
            className="w-full max-w-lg rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-[#2a2a20]">Add Suggestion to Menu</h3>
            <p className="mt-1 text-xs text-[#5a5544]">
              This creates a real menu item and marks the suggestion as Added to Menu.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-semibold">Food name *</label>
                <input
                  required
                  value={addToMenuForm.name}
                  onChange={(e) => setAddToMenuForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">Category *</label>
                <select
                  value={addToMenuForm.category}
                  onChange={(e) =>
                    setAddToMenuForm((prev) => ({
                      ...prev,
                      category: e.target.value as MenuCategory,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3 py-2 text-sm"
                >
                  {(Object.keys(menuCategoryLabels) as MenuCategory[]).map((key) => (
                    <option key={key} value={key}>
                      {menuCategoryLabels[key]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold">Description</label>
                <textarea
                  value={addToMenuForm.description}
                  onChange={(e) =>
                    setAddToMenuForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  rows={3}
                  className="mt-1 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">Image URL (optional)</label>
                <input
                  value={addToMenuForm.imageUrl}
                  onChange={(e) => setAddToMenuForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddToMenuSuggestionId(null)}
                className="rounded-xl border border-[#dfd3bc] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={addingToMenu}
                className="rounded-xl bg-[#2f6b3a] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {addingToMenu ? 'Adding...' : 'Confirm Add to Menu'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
