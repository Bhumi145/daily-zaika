import { useEffect, useState } from 'react'
import { CheckCircle2, Star } from 'lucide-react'
import { createFeedback, fetchApprovedFeedback, type PublicFeedback } from '../api/client'
import { feedbackCategories } from '../data/content'

export function FeedbackPage() {
  const [rating, setRating] = useState<number>(5)
  const [category, setCategory] = useState<string>('OVERALL')
  const [comment, setComment] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [reviews, setReviews] = useState<PublicFeedback[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchApprovedFeedback()
      .then((data) => setReviews(data))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(false)

    try {
      await createFeedback({ name, phone, rating, category, comment })
      setSuccess(true)
      setComment('')
      setName('')
      setPhone('')
      setRating(5)
      setCategory('OVERALL')
      // Newly submitted reviews stay private until approved — do not prepend to public list.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-[#2f6b3a]">Customer Reviews & Feedback</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#5a5544]">
          Share your experience with taste, delivery, or hygiene. Approved reviews appear publicly for everyone.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-sm transition hover:shadow-md lg:col-span-5"
        >
          <h2 className="text-xl font-bold text-[#2a2a20]">Share Feedback</h2>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#3d3a2e]">Rating *</label>
              <div className="mt-2 flex gap-2" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`${value} stars`}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                      value <= rating
                        ? 'border-[#f2b84e] bg-[#fff5db] text-[#d97706]'
                        : 'border-[#dfd3bc] bg-[#fdfaf3] text-[#a39a84]'
                    }`}
                  >
                    <Star className={`h-5 w-5 ${value <= rating ? 'fill-[#f59e0b]' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-[#3d3a2e]">
                Topic
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
              >
                {feedbackCategories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="comment" className="block text-sm font-semibold text-[#3d3a2e]">
                Your message *
              </label>
              <textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                maxLength={1000}
                rows={4}
                placeholder="Taste, warm delivery, hygiene, or any improvement idea..."
                className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="fb-name" className="block text-sm font-semibold text-[#3d3a2e]">
                  Your name *
                </label>
                <input
                  id="fb-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  className="mt-1.5 w-full rounded-xl border border-[#dfd3bc] bg-[#fdfaf3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2f6b3a]"
                />
              </div>
              <div>
                <label htmlFor="fb-phone" className="block text-sm font-semibold text-[#3d3a2e]">
                  Phone (optional)
                </label>
                <input
                  id="fb-phone"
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
                Thank you! Your review was submitted and is awaiting approval before it appears
                publicly.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#2f6b3a] py-3 text-sm font-bold text-white transition hover:bg-[#25572f] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>

        <div className="rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-xl font-bold text-[#2a2a20]">Published Customer Reviews</h2>
          {loading ? (
            <p className="mt-8 text-center text-sm text-[#5a5544]">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-[#fdf8ee] p-8 text-center text-sm text-[#5a5544]">
              No published reviews yet. Be the first to share your experience!
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-[#efe6d2] bg-[#fdfaf3] p-4 transition hover:border-[#2f6b3a]/30"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#2a2a20]">{r.name}</span>
                      <span className="rounded-xl bg-[#e6f3e8] px-2.5 py-0.5 text-xs font-semibold text-[#2f6b3a]">
                        {r.category}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-[#d97706]">
                      {'★'.repeat(r.rating)}
                      {'☆'.repeat(5 - r.rating)}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-[#3d3a2e]">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
