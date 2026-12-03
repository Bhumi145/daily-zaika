import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  Clock,
  Heart,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Utensils,
} from 'lucide-react'
import { fetchApprovedFeedback, fetchPublicMenu, type MenuItem, type PublicFeedback } from '../api/client'
import {
  business,
  daywisePlan,
  heroImage,
  mealTimings,
  menuSections,
  monthlyPlans,
  planWhatsAppMessage,
  policies,
  sundaySpecialSection,
  whatsappUrl,
  whyChoose,
  type MealType,
} from '../data/content'

const whyIcons = [Utensils, ShieldCheck, Truck, Leaf]
const mealKeys: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER']

export function HomePage() {
  const [reviews, setReviews] = useState<PublicFeedback[]>([])
  const [menuByCategory, setMenuByCategory] = useState<Partial<Record<MealType | 'SUNDAY_SPECIAL', MenuItem[]>>>({})
  const [menuLoading, setMenuLoading] = useState(true)
  const [menuError, setMenuError] = useState<string | null>(null)

  useEffect(() => {
    fetchApprovedFeedback()
      .then((items) => setReviews(items.slice(0, 6)))
      .catch(() => setReviews([]))
  }, [])

  useEffect(() => {
    setMenuLoading(true)
    fetchPublicMenu()
      .then((data) => {
        setMenuByCategory(data)
        setMenuError(null)
      })
      .catch(() => {
        setMenuByCategory({})
        setMenuError('Menu is temporarily unavailable. Please try again shortly.')
      })
      .finally(() => setMenuLoading(false))
  }, [])

  return (
    <div className="flex flex-col">
      {/* 1. Hero */}
      <section className="relative min-h-[88vh] overflow-hidden">
        <img
          src={heroImage.src}
          alt={heroImage.alt}
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#14361a]/92 via-[#1f4a28]/78 to-[#2f6b3a]/45" />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-center px-4 py-16 text-white">
          <p className="animate-fade-up text-sm font-semibold uppercase tracking-[0.2em] text-[#f7c873]">
            Daily Zaika · {business.city}
          </p>
          <h1 className="animate-fade-up mt-4 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
            {business.name}
          </h1>
          <p className="animate-fade-up-delay mt-3 max-w-xl text-lg text-white/90 sm:text-xl">
            {business.tagline}
          </p>
          <p className="animate-fade-up-delay mt-4 max-w-lg text-sm text-white/80 sm:text-base">
            Fresh homemade vegetarian meals with reusable steel tiffin and free delivery across our service
            area.
          </p>
          <div className="animate-fade-up-delay mt-8 flex flex-wrap gap-3">
            <a
              href={whatsappUrl('Hello Daily Zaika, mujhe tiffin subscription start karwana hai.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#f7c873] px-5 py-3 text-sm font-bold text-[#2a2a20] shadow-md transition hover:-translate-y-0.5 hover:bg-[#f2b84e] hover:shadow-lg"
            >
              <MessageCircle className="h-4 w-4" />
              Order on WhatsApp
            </a>
            <a
              href="#plans"
              className="inline-flex items-center gap-2 rounded-xl border border-white/60 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              View Meal Plans
            </a>
          </div>
        </div>
      </section>

      {/* 2. Meal Plans */}
      <section id="plans" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold text-[#2f6b3a] sm:text-4xl">Our Meal Plans</h2>
          <p className="mt-2 text-[#5a5544]">
            Monthly subscriptions for everyday convenience, plus a flexible day-wise option.
          </p>
        </div>

        <p className="mb-4 text-xs font-bold uppercase tracking-wider text-[#c2410c]">Monthly Subscriptions</p>
        <div className="grid gap-6 md:grid-cols-3">
          {monthlyPlans.map((plan) => (
            <div
              key={plan.id}
              className={`group relative flex flex-col rounded-2xl border-2 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                plan.highlight ? 'border-[#2f6b3a] shadow-md' : 'border-[#efe6d2]'
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 right-5 rounded-xl bg-[#c2410c] px-3 py-1 text-xs font-bold text-white shadow">
                  Best Value
                </span>
              )}
              <p className="text-xs font-bold uppercase tracking-wider text-[#c2410c]">{plan.badge}</p>
              <h3 className="mt-1 text-xl font-extrabold text-[#2a2a20]">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#2f6b3a]">{plan.priceLabel.replace('/month', '')}</span>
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
                href={whatsappUrl(planWhatsAppMessage(plan))}
                target="_blank"
                rel="noreferrer"
                className={`mt-6 block rounded-xl px-4 py-2.5 text-center text-sm font-bold transition ${
                  plan.highlight
                    ? 'bg-[#2f6b3a] text-white hover:bg-[#25572f]'
                    : 'bg-[#fdf3de] text-[#2f6b3a] hover:bg-[#f7e5c2]'
                }`}
              >
                Enquire on WhatsApp
              </a>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <p className="mb-4 text-xs font-bold uppercase tracking-wider text-[#c2410c]">Flexible Day-wise</p>
          <div className="flex flex-col gap-6 rounded-2xl border-2 border-dashed border-[#c2410c]/40 bg-white p-6 shadow-sm transition hover:shadow-md md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#c2410c]">{daywisePlan.badge}</p>
              <h3 className="mt-1 text-2xl font-extrabold text-[#2a2a20]">{daywisePlan.name}</h3>
              <p className="mt-2 text-2xl font-extrabold text-[#2f6b3a]">{daywisePlan.priceLabel}</p>
              <p className="mt-1 text-sm font-semibold text-[#c2410c]">{daywisePlan.perLabel}</p>
              <ul className="mt-4 space-y-2 text-sm text-[#3d3a2e]">
                {daywisePlan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2f6b3a]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href={whatsappUrl(planWhatsAppMessage(daywisePlan))}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#c2410c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#9f3409]"
            >
              Enquire Day-wise Plan
            </a>
          </div>
        </div>
      </section>

      {/* 3. Menu */}
      <section id="menu" className="scroll-mt-24 bg-[#f7efdc] px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-bold text-[#2f6b3a] sm:text-4xl">
              Breakfast, Lunch & Dinner
            </h2>
            <p className="mt-2 text-[#5a5544]">Rotational homemade vegetarian food, fresh every day.</p>
          </div>

          {menuLoading ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-[#5a5544]">Loading today&apos;s menu...</p>
          ) : menuError ? (
            <p className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
              {menuError}
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {mealKeys.map((meal) => {
                const section = menuSections[meal]
                const items = menuByCategory[meal] ?? []
                return (
                  <article
                    key={meal}
                    className="group overflow-hidden rounded-2xl border border-[#e8dcc4] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={section.image}
                        alt={section.imageAlt}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                      <div className="absolute bottom-3 left-4">
                        <h3 className="text-lg font-extrabold text-white">{section.title}</h3>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#f7c873]">
                          {section.subtitle}
                        </p>
                      </div>
                    </div>
                    {items.length === 0 ? (
                      <p className="p-5 text-sm text-[#5a5544]">No active items in this category yet.</p>
                    ) : (
                      <ul className="space-y-2 p-5 text-sm text-[#3d3a2e]">
                        {items.map((item) => (
                          <li key={item.id} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c2410c]" />
                            <span>
                              <span className="font-medium">{item.name}</span>
                              {item.description ? (
                                <span className="mt-0.5 block text-xs text-[#5a5544]">{item.description}</span>
                              ) : null}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. Sunday Special */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <div className="grid overflow-hidden rounded-3xl border border-[#e8dcc4] bg-white shadow-sm md:grid-cols-2">
          <div className="relative min-h-56">
            <img
              src={sundaySpecialSection.image}
              alt={sundaySpecialSection.imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="flex flex-col justify-center p-8 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-wider text-[#c2410c]">Weekly Treat</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#2f6b3a]">
              {sundaySpecialSection.title}
            </h2>
            <p className="mt-2 text-sm text-[#5a5544]">{sundaySpecialSection.subtitle}</p>
            {menuLoading ? (
              <p className="mt-5 text-sm text-[#5a5544]">Loading Sunday specials...</p>
            ) : (menuByCategory.SUNDAY_SPECIAL ?? []).length === 0 ? (
              <p className="mt-5 text-sm text-[#5a5544]">Sunday specials will appear here soon.</p>
            ) : (
              <ul className="mt-5 space-y-2.5 text-sm text-[#3d3a2e]">
                {(menuByCategory.SUNDAY_SPECIAL ?? []).map((item) => (
                  <li key={item.id} className="flex items-start gap-2">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#c2410c]" />
                    <span>
                      <span className="font-medium">{item.name}</span>
                      {item.description ? (
                        <span className="mt-0.5 block text-xs text-[#5a5544]">{item.description}</span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* 5. Meal Timings */}
      <section id="timings" className="scroll-mt-24 bg-[#2f6b3a] px-4 py-14 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 text-center">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">Meal Timings</h2>
            <p className="mt-2 text-sm text-white/80">Delivered fresh within these windows, every day.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {mealTimings.map((slot) => (
              <div
                key={slot.meal}
                className="rounded-2xl bg-white/10 p-5 text-center backdrop-blur transition hover:bg-white/15"
              >
                <Clock className="mx-auto h-5 w-5 text-[#f7c873]" />
                <p className="mt-3 text-lg font-extrabold">{slot.meal}</p>
                <p className="mt-1 text-sm font-semibold text-[#f7c873]">{slot.time}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why Choose */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold text-[#2f6b3a] sm:text-4xl">
            Why Choose Daily Zaika?
          </h2>
          <p className="mt-2 text-[#5a5544]">Simple, hygienic homemade food you can trust every day.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyChoose.map((item, idx) => {
            const Icon = whyIcons[idx % whyIcons.length]
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#efe6d2] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#2f6b3a]/40 hover:shadow-md"
              >
                <Icon className="h-6 w-6 text-[#2f6b3a]" />
                <h3 className="mt-3 font-bold text-[#2a2a20]">{item.title}</h3>
                <p className="mt-1.5 text-sm text-[#5a5544]">{item.text}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* 7. Customer Reviews */}
      <section className="bg-[#f7efdc] px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#2f6b3a] sm:text-4xl">Customer Reviews</h2>
              <p className="mt-2 text-sm text-[#5a5544]">Real feedback from Daily Zaika customers.</p>
            </div>
            <Link
              to="/feedback"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2f6b3a] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#25572f]"
            >
              <Heart className="h-4 w-4" />
              Share Your Review
            </Link>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-[#e8dcc4] bg-white p-8 text-center text-sm text-[#5a5544]">
              Approved reviews will appear here. Be the first to share your experience!
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <blockquote
                  key={review.id}
                  className="rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-center gap-1 text-[#d97706]">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-[#f59e0b]" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#3d3a2e]">&ldquo;{review.comment}&rdquo;</p>
                  <footer className="mt-4 text-sm font-bold text-[#2f6b3a]">{review.name}</footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Policy strip */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="rounded-2xl border border-[#efe6d2] bg-white p-6 shadow-sm">
          <h3 className="text-xl font-extrabold text-[#2f6b3a]">Payment & Policy</h3>
          <ul className="mt-4 grid gap-2.5 text-sm text-[#3d3a2e] sm:grid-cols-2">
            {policies.map((policy) => (
              <li key={policy} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2f6b3a]" />
                <span>{policy}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-[#5a5544]">
            <MapPin className="h-4 w-4 text-[#c2410c]" />
            {business.serviceArea}
          </p>
        </div>
      </section>

      {/* 8. Contact */}
      <section id="contact" className="scroll-mt-24 bg-[#1f4a28] px-4 py-14 text-white">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
          <div>
            <h2 className="font-display text-2xl font-bold">Contact & WhatsApp</h2>
            <p className="mt-2 text-sm text-white/85">
              Subscription, day-wise thali, or any enquiry — call or WhatsApp us in {business.city}.
            </p>
            <a
              href={whatsappUrl('Hello Daily Zaika, mujhe jaankari chahiye.')}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#f7c873] px-4 py-2.5 text-sm font-bold text-[#2a2a20] transition hover:bg-[#f2b84e]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
          {business.contacts.map((contact) => (
            <div key={contact.name} className="rounded-2xl bg-white/10 p-5 transition hover:bg-white/15">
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
            <p className="text-xs font-bold uppercase tracking-wider text-[#f7c873]">Kitchen Address</p>
            <p className="mt-1 text-base font-medium text-white">{business.kitchenAddress}</p>
            <p className="mt-2 text-sm text-white/75">
              Reusable steel tiffin provided by us · Fresh hygienic homemade vegetarian food · Free delivery
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
