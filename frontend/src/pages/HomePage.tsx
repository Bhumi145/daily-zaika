import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  Clock,
  Gift,
  Heart,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Truck,
  Utensils,
} from 'lucide-react'
import { fetchSuggestions, voteSuggestion, type PublicSuggestion } from '../api/client'
import {
  business,
  highlights,
  mealShortLabels,
  menu,
  plans,
  policies,
  referralOffer,
  whatsappUrl,
  type MealType,
} from '../data/content'

const highlightIcons = [Utensils, Truck, ShieldCheck, Leaf]

export function HomePage() {
  const [topSuggestions, setTopSuggestions] = useState<PublicSuggestion[]>([])
  const [votedIds, setVotedIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('dz_voted_suggestions') ?? '[]') as number[]
    } catch {
      return []
    }
  })

  useEffect(() => {
    fetchSuggestions()
      .then((items) => setTopSuggestions(items.slice(0, 6)))
      .catch(() => setTopSuggestions([]))
  }, [])

  async function handleQuickVote(id: number) {
    if (votedIds.includes(id)) return
    try {
      const updated = await voteSuggestion(id)
      setTopSuggestions((prev) => prev.map((item) => (item.id === id ? updated : item)))
      const next = [...votedIds, id]
      setVotedIds(next)
      localStorage.setItem('dz_voted_suggestions', JSON.stringify(next))
    } catch {
      // ignore transient error on homepage quick vote
    }
  }

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2f6b3a] via-[#265830] to-[#1a3f22] px-4 py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#f7c873]">
              <MapPin className="h-3.5 w-3.5" />
              Homemade Tiffin Service in {business.city}
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">
              {business.tagline}
            </h1>
            <p className="mt-4 max-w-lg text-base text-white/90 sm:text-lg">
              Ghar jaisa shuddh shakahari khana, roz fresh. Breakfast, lunch aur dinner — reusable steel
              tiffin aur free delivery ke saath.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={whatsappUrl('Hello Daily Zaika, mujhe tiffin subscription start karwana hai.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#f7c873] px-5 py-3 text-sm font-bold text-[#2a2a20] shadow-md transition hover:bg-[#f2b84e]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp pe Subscribe Kijiye
              </a>
              <Link
                to="/suggest"
                className="inline-flex items-center gap-2 rounded-xl border border-white/50 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Sparkles className="h-4 w-4" />
                Apni Pasand ki Dish Suggest Kijiye
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 rounded-3xl bg-white/10 p-5 backdrop-blur sm:grid-cols-2">
            {highlights.map((item, idx) => {
              const Icon = highlightIcons[idx % highlightIcons.length]
              return (
                <div key={item.title} className="rounded-2xl bg-white/10 p-4">
                  <Icon className="h-5 w-5 text-[#f7c873]" />
                  <p className="mt-2 font-bold">{item.title}</p>
                  <p className="mt-0.5 text-sm text-white/80">{item.text}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section id="plans" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold text-[#2f6b3a]">Monthly Tiffin Plans</h2>
          <p className="mt-2 text-[#5a5544]">Apni zaroorat ke hisaab se best plan chuniye — 30 din, Mon to Sun.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border-2 bg-white p-6 shadow-sm transition hover:shadow-md ${
                plan.highlight ? 'border-[#2f6b3a] shadow-lg' : 'border-[#efe6d2]'
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 right-5 rounded-full bg-[#c2410c] px-3 py-1 text-xs font-bold text-white shadow">
                  Best Value
                </span>
              )}
              <p className="text-xs font-bold uppercase tracking-wider text-[#c2410c]">{plan.badge}</p>
              <h3 className="mt-1 text-xl font-extrabold text-[#2a2a20]">{plan.name}</h3>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#2f6b3a]">
                  ₹{plan.price.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-[#5a5544]">/month</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-[#c2410c]">{plan.perLabel}</p>

              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[#3d3a2e]">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2f6b3a]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <a
                href={whatsappUrl(
                  `Hello Daily Zaika, mujhe ${plan.badge} (${plan.name} - ₹${plan.price}/month) ke baare mein jaankari chahiye.`,
                )}
                target="_blank"
                rel="noreferrer"
                className={`mt-6 block rounded-xl px-4 py-2.5 text-center text-sm font-bold transition ${
                  plan.highlight
                    ? 'bg-[#2f6b3a] text-white hover:bg-[#25572f]'
                    : 'bg-[#fdf3de] text-[#2f6b3a] hover:bg-[#f7e5c2]'
                }`}
              >
                Is Plan ke liye WhatsApp Karein
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="scroll-mt-24 bg-[#f7efdc] px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-extrabold text-[#2f6b3a]">What&apos;s on the Menu?</h2>
            <p className="mt-2 text-[#5a5544]">Rozana badalta hua fresh ghar ka khana.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {(['BREAKFAST', 'LUNCH', 'DINNER'] as MealType[]).map((meal) => (
              <div key={meal} className="rounded-2xl border border-[#e8dcc4] bg-white p-6 shadow-sm">
                <h3 className="text-xl font-extrabold text-[#2f6b3a]">{menu[meal].title}</h3>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#c2410c]">
                  {menu[meal].subtitle}
                </p>
                <ul className="mt-4 space-y-2 text-sm text-[#3d3a2e]">
                  {menu[meal].items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c2410c]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Community Top Suggestions */}
          <div className="mt-12 rounded-3xl border border-[#e8dcc4] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-extrabold text-[#2f6b3a]">
                  Customers ki Pasand — Top Menu Suggestions
                </h3>
                <p className="mt-1 text-sm text-[#5a5544]">
                  Aap bhi apni pasand ka nashta ya sabzi suggest karein, ya dusron ke suggestions ko vote karein!
                </p>
              </div>
              <Link
                to="/suggest"
                className="rounded-xl bg-[#c2410c] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#9f3409]"
              >
                + Nayi Dish Suggest Karein
              </Link>
            </div>

            {topSuggestions.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-[#fdf8ee] p-6 text-center text-sm text-[#5a5544]">
                Abhi koi dish suggestion nahi aaya hai — pehla suggestion aap bhejiye!
              </div>
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {topSuggestions.map((item) => {
                  const voted = votedIds.includes(item.id)
                  return (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-[#efe6d2] bg-[#fdfaf3] p-4"
                    >
                      <div>
                        <span className="inline-block rounded-full bg-[#e6f3e8] px-2.5 py-0.5 text-xs font-semibold text-[#2f6b3a]">
                          {mealShortLabels[item.meal]}
                        </span>
                        <p className="mt-1.5 font-bold text-[#2a2a20]">{item.dish}</p>
                        {item.details && <p className="mt-0.5 text-xs text-[#5a5544]">{item.details}</p>}
                        <p className="mt-1 text-xs text-[#7c745c]">by {item.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuickVote(item.id)}
                        disabled={voted}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                          voted
                            ? 'border-[#2f6b3a] bg-[#2f6b3a] text-white'
                            : 'border-[#d6c9ae] bg-white text-[#2a2a20] hover:border-[#2f6b3a] hover:text-[#2f6b3a]'
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        {item.votes}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Referral & Policy */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border-2 border-[#f2c9a0] bg-gradient-to-br from-[#fff5e8] to-white p-6 shadow-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c2410c]/10 px-3 py-1 text-xs font-bold text-[#c2410c]">
              <Gift className="h-3.5 w-3.5" />
              {referralOffer.badge}
            </span>
            <h3 className="mt-3 text-2xl font-extrabold text-[#c2410c]">{referralOffer.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#3d3a2e]">{referralOffer.text}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/feedback"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2f6b3a] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#25572f]"
              >
                <Heart className="h-4 w-4" />
                Feedback Dijiye
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#efe6d2] bg-white p-6 shadow-sm">
            <h3 className="text-xl font-extrabold text-[#2f6b3a]">Payment & Policy</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#3d3a2e]">
              {policies.map((policy) => (
                <li key={policy} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2f6b3a]" />
                  <span>{policy}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-4 border-t border-[#efe6d2] pt-4 text-xs text-[#5a5544]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#c2410c]" />
                {business.operatingDays}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#c2410c]" />
                {business.serviceArea}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-24 bg-[#2f6b3a] px-4 py-14 text-white">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
          <div>
            <h2 className="text-2xl font-extrabold">Contact Us</h2>
            <p className="mt-2 text-sm text-white/85">
              Subscription, trial meal ya kisi bhi enquiry ke liye call ya WhatsApp kijiye.
            </p>
          </div>
          {business.contacts.map((contact) => (
            <div key={contact.name} className="rounded-2xl bg-white/10 p-5">
              <p className="text-sm font-semibold text-white/85">{contact.name}</p>
              <a
                href={`tel:${contact.tel}`}
                className="mt-1.5 inline-flex items-center gap-2 text-lg font-extrabold text-[#f7c873] hover:underline"
              >
                <Phone className="h-4 w-4" />
                {contact.phone}
              </a>
            </div>
          ))}
          <div className="rounded-2xl bg-white/10 p-5 md:col-span-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#f7c873]">Our Kitchen Address</p>
            <p className="mt-1 text-base font-medium text-white">{business.kitchenAddress}</p>
          </div>
        </div>
      </section>
    </div>
  )
}
