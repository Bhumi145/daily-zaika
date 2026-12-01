import { useEffect, useState } from 'react'
import { CheckCircle2, Sparkles, ThumbsUp } from 'lucide-react'
import {
  createSuggestion,
  fetchSuggestions,
  voteSuggestion,
  type PublicSuggestion,
} from '../api/client'
import { mealLabels, mealShortLabels, type MealType, type SuggestionStatus } from '../data/content'

const statusBadge: Record<SuggestionStatus, { label: string; className: string }> = {
  PENDING: { label: 'Suggested', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  PLANNED: { label: 'Upcoming Menu', className: 'bg-blue-50 text-blue-800 border-blue-200' },
  ADDED: { label: 'Added to Menu', className: 'bg-green-50 text-green-800 border-green-200' },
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
  const [votedIds, setVotedIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('dz_voted_suggestions') ?? '[]') as number[]
    } catch {
      return []
    }
  })

  useEffect(() => {
    let active = true
    fetchSuggestions(filter === 'ALL' ? undefined : filter)
      .then((items) => {
        if (active) {
          setSuggestions(items)
          setListError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setListError(err instanceof Error ? err.message : 'Suggestions load nahi ho paye.')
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
      setName('')
      setPhone('')
      if (filter === 'ALL' || filter === created.meal) {
        setSuggestions((prev) => [created, ...prev])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Suggestion submit nahi ho paya.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleVote(id: number) {
    if (votedIds.includes(id)) return
    try {
      const updated = await voteSuggestion(id)
      setSuggestions((prev) => prev.map((s) => (s.id === id ? updated : s)))
      const next = [...votedIds, id]
      setVotedIds(next)
      localStorage.setItem('dz_voted_suggestions', JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f3e8] px-3 py-1 text-xs font-bold text-[#2f6b3a]">
          <Sparkles className="h-3.5 w-3.5" />
          Customer Menu Board
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-[#2f6b3a]">Aapki Pasand, Hamara Menu</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#5a5544]">
          Nashta mein kya khana pasand hai ya lunch/dinner mein kaunsi sabzi banani chahiye? Apna suggestion
          bhejiye ya dusron ke ideas ko vote kijiye.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-sm lg:col-span-5"
        >
          <h2 className="text-xl font-bold text-[#2a2a20]">Nayi Dish Suggest Kijiye</h2>
          <p className="mt-1 text-xs text-[#5a5544]">Sabse zyada votes wali dishes agle hafte ke menu mein aayengi.</p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#3d3a2e]">Kaunsa Meal? *</label>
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
                Dish / Sabzi ka Naam *
              </label>
              <input
                id="dish"
                value={dish}
                onChange={(e) => setDish(e.target.value)}
                required
                maxLength={120}
                placeholder="jaise: Methi Paratha, Bhindi Masala, Paneer Bhurji, Chole Bhature"
                className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
              />
            </div>

            <div>
              <label htmlFor="details" className="block text-sm font-semibold text-[#3d3a2e]">
                Kuch aur batana chahte hain? (optional)
              </label>
              <textarea
                id="details"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="jaise: Sunday breakfast mein, kam masale wali, dahi ke saath"
                className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="suggest-name" className="block text-sm font-semibold text-[#3d3a2e]">
                  Aapka Naam *
                </label>
                <input
                  id="suggest-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  placeholder="Aapka naam"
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
                Dhanyavaad! Aapka suggestion MySQL mein save ho gaya hai aur list mein dikh raha hai.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#2f6b3a] py-3 text-sm font-bold text-white transition hover:bg-[#25572f] disabled:opacity-60"
            >
              {submitting ? 'Bhej rahe hain...' : 'Suggestion Submit Kijiye'}
            </button>
          </div>
        </form>

        {/* Live Suggestions Board */}
        <div className="rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#2a2a20]">Sabke Suggestions ({suggestions.length})</h2>
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'BREAKFAST', 'LUNCH', 'DINNER'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    if (tab !== filter) {
                      setLoadingList(true)
                      setFilter(tab)
                    }
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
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
            <p className="mt-8 text-center text-sm text-[#5a5544]">Suggestions load ho rahe hain...</p>
          ) : listError ? (
            <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{listError}</p>
          ) : suggestions.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-[#fdf8ee] p-8 text-center text-sm text-[#5a5544]">
              Is category mein abhi koi suggestion nahi hai. Pehla suggestion aap add kijiye!
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {suggestions.map((item) => {
                const voted = votedIds.includes(item.id)
                const badge = statusBadge[item.status]
                return (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 rounded-2xl border border-[#efe6d2] bg-[#fdfaf3] p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#e6f3e8] px-2.5 py-0.5 text-xs font-bold text-[#2f6b3a]">
                          {mealLabels[item.meal]}
                        </span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}>
                          {badge.label}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-[#2a2a20]">{item.dish}</h3>
                      {item.details && <p className="mt-1 text-sm text-[#5a5544]">{item.details}</p>}
                      <p className="mt-1.5 text-xs text-[#7c745c]">Suggested by {item.name}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleVote(item.id)}
                      disabled={voted}
                      title={voted ? 'Aapne vote kar diya hai' : 'Mujhe bhi chahiye (+1 vote)'}
                      className={`flex shrink-0 flex-col items-center rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        voted
                          ? 'border-[#2f6b3a] bg-[#2f6b3a] text-white'
                          : 'border-[#d6c9ae] bg-white text-[#2a2a20] hover:border-[#2f6b3a] hover:text-[#2f6b3a]'
                      }`}
                    >
                      <ThumbsUp className="h-4 w-4" />
                      <span className="mt-0.5">{item.votes}</span>
                    </button>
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
