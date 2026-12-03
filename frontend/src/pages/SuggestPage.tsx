import { useEffect, useState } from 'react'
import { CheckCircle2, Sparkles } from 'lucide-react'
import { createSuggestion, fetchMySuggestions, type PublicSuggestion } from '../api/client'
import { mealLabels, mealShortLabels, type MealType, type SuggestionStatus } from '../data/content'

const statusBadge: Record<SuggestionStatus, { label: string; className: string }> = {
  PENDING: { label: 'Under Review', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  PLANNED: { label: 'Upcoming Menu', className: 'bg-blue-50 text-blue-800 border-blue-200' },
  ADDED: { label: 'Added to Menu', className: 'bg-green-50 text-green-800 border-green-200' },
  REJECTED: { label: 'Not Selected', className: 'bg-red-50 text-red-700 border-red-200' },
}

export function SuggestPage() {
  const [meal, setMeal] = useState<MealType>('BREAKFAST')
  const [dish, setDish] = useState('')
  const [details, setDetails] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [filter, setFilter] = useState<'ALL' | MealType>('ALL')
  const [suggestions, setSuggestions] = useState<PublicSuggestion[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [listError, setListError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoadingList(true)
    fetchMySuggestions(filter === 'ALL' ? undefined : filter)
      .then((items) => {
        if (active) {
          setSuggestions(items)
          setListError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setListError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
        }
      })
      .finally(() => {
        if (active) setLoadingList(false)
      })
    return () => {
      active = false
    }
  }, [filter])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(false)

    try {
      const created = await createSuggestion({ name, phone, meal, dish, details })
      setSuccess(true)
      setDish('')
      setDetails('')
      if (filter === 'ALL' || filter === created.meal) {
        setSuggestions((prev) => [created, ...prev])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#e6f3e8] px-3 py-1 text-xs font-bold text-[#2f6b3a]">
          <Sparkles className="h-3.5 w-3.5" />
          Your Dish Ideas
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-[#2f6b3a]">Suggest a Dish</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#5a5544]">
          Tell us what you would love in breakfast, lunch, or dinner. You will only see the suggestions you
          submit, along with their status.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-sm transition hover:shadow-md lg:col-span-5"
        >
          <h2 className="text-xl font-bold text-[#2a2a20]">Submit a Suggestion</h2>
          <p className="mt-1 text-xs text-[#5a5544]">We review every idea for upcoming menus.</p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#3d3a2e]">Which meal? *</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['BREAKFAST', 'LUNCH', 'DINNER'] as MealType[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMeal(key)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition sm:text-sm ${
                      meal === key
                        ? 'border-[#2f6b3a] bg-[#2f6b3a] text-white'
                        : 'border-[#dfd3bc] bg-[#fdfaf3] text-[#3d3a2e] hover:border-[#2f6b3a]'
                    }`}
                  >
                    {mealShortLabels[key]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="dish" className="block text-sm font-semibold text-[#3d3a2e]">
                Dish / Sabzi name *
              </label>
              <input
                id="dish"
                value={dish}
                onChange={(e) => setDish(e.target.value)}
                required
                maxLength={120}
                placeholder="e.g. Methi Paratha, Bhindi Masala, Paneer Bhurji"
                className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
              />
            </div>

            <div>
              <label htmlFor="details" className="block text-sm font-semibold text-[#3d3a2e]">
                Any details? (optional)
              </label>
              <textarea
                id="details"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="e.g. mild spices, with curd, Sunday breakfast"
                className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="suggest-name" className="block text-sm font-semibold text-[#3d3a2e]">
                  Your name *
                </label>
                <input
                  id="suggest-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
                />
              </div>
              <div>
                <label htmlFor="suggest-phone" className="block text-sm font-semibold text-[#3d3a2e]">
                  Phone (optional)
                </label>
                <input
                  id="suggest-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={20}
                  placeholder="9XXXXXXXXX"
                  className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}
            {success && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl bg-green-50 px-3.5 py-2.5 text-sm text-green-800"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Thank you! Your suggestion has been submitted successfully.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#2f6b3a] py-3 text-sm font-bold text-white transition hover:bg-[#25572f] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Suggestion'}
            </button>
          </div>
        </form>

        <div className="rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#2a2a20]">Your Suggestions ({suggestions.length})</h2>
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'BREAKFAST', 'LUNCH', 'DINNER'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    if (tab !== filter) {
                      setFilter(tab)
                    }
                  }}
                  className={`rounded-xl px-3 py-1 text-xs font-bold transition ${
                    filter === tab
                      ? 'bg-[#2f6b3a] text-white'
                      : 'bg-[#f5ebd6] text-[#3d3a2e] hover:bg-[#ead9b5]'
                  }`}
                >
                  {tab === 'ALL' ? 'All' : mealShortLabels[tab]}
                </button>
              ))}
            </div>
          </div>

          {loadingList ? (
            <p className="mt-8 text-center text-sm text-[#5a5544]">Loading your suggestions...</p>
          ) : listError ? (
            <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{listError}</p>
          ) : suggestions.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-[#fdf8ee] p-8 text-center text-sm text-[#5a5544]">
              You have not submitted any suggestions yet. Share your first dish idea!
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {suggestions.map((item) => {
                const badge = statusBadge[item.status]
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#efe6d2] bg-[#fdfaf3] p-4 transition hover:border-[#2f6b3a]/40"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-xl bg-[#e6f3e8] px-2.5 py-0.5 text-xs font-bold text-[#2f6b3a]">
                        {mealLabels[item.meal]}
                      </span>
                      <span className={`rounded-xl border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-[#2a2a20]">{item.dish}</h3>
                    {item.details && <p className="mt-1 text-sm text-[#5a5544]">{item.details}</p>}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
