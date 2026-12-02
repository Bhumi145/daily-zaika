export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER'

export type SuggestionStatus = 'PENDING' | 'PLANNED' | 'ADDED'

export type FeedbackStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export const business = {
  name: 'Daily Zaika',
  tagline: 'Everyday Homemade Happiness.',
  city: 'Bhopal',
  kitchenAddress: 'Pravitra Pariasar, Katara Hills, House No. 48, Bhopal',
  serviceArea: 'Limited radius (approx. 2–3 km around Katara Hills)',
  operatingDays: 'Monday to Sunday (7 days a week)',
  whatsappNumber: '919131220169',
  contacts: [
    { name: 'Rakesh Singh', phone: '+91 91312 20169', tel: '+919131220169' },
    { name: 'Dimpal Singh', phone: '+91 75838 42724', tel: '+917583842724' },
  ],
}

export interface Plan {
  id: string
  badge: string
  name: string
  price: number
  priceLabel: string
  perLabel: string
  features: string[]
  highlight?: boolean
  kind: 'monthly' | 'daywise'
}

/** Single source of truth for meal plans and prices. */
export const plans: Plan[] = [
  {
    id: 'breakfast',
    badge: 'Plan 1',
    name: 'Breakfast Only',
    price: 999,
    priceLabel: '₹999/month',
    perLabel: '₹33 per day',
    kind: 'monthly',
    features: [
      'Breakfast daily, Monday to Sunday (30 days)',
      'Fresh homemade vegetarian breakfast',
      'Free delivery within service area',
    ],
  },
  {
    id: 'lunch-dinner',
    badge: 'Plan 2',
    name: 'Lunch + Dinner',
    price: 3499,
    priceLabel: '₹3,499/month',
    perLabel: '₹116 per day',
    kind: 'monthly',
    features: [
      'Two home-style meals daily',
      'Monday to Sunday (30 days)',
      'Free delivery within service area',
    ],
  },
  {
    id: 'all-meals',
    badge: 'Plan 3',
    name: 'Breakfast + Lunch + Dinner',
    price: 4499,
    priceLabel: '₹4,499/month',
    perLabel: '₹150 per day',
    kind: 'monthly',
    highlight: true,
    features: [
      'All three meals daily',
      'Monday to Sunday (30 days)',
      'Free delivery within service area',
    ],
  },
  {
    id: 'daywise',
    badge: 'Plan 4',
    name: 'Day-wise Plan',
    price: 70,
    priceLabel: '₹70 per thali',
    perLabel: 'No monthly commitment',
    kind: 'daywise',
    features: [
      'Select specific days as needed',
      'One thali = Lunch or Dinner',
      'Example: Sat–Sun Lunch + Dinner = 8 thalis × ₹70 = ₹560',
      'Two weekends (4 days) = ₹1,120',
      'Free delivery within service area',
    ],
  },
]

export const monthlyPlans = plans.filter((p) => p.kind === 'monthly')
export const daywisePlan = plans.find((p) => p.kind === 'daywise')!

export const mealTimings = [
  { meal: 'Breakfast', time: '8:00 AM – 10:00 AM' },
  { meal: 'Lunch', time: '12:00 PM – 2:00 PM' },
  { meal: 'Dinner', time: '8:00 PM – 10:00 PM' },
] as const

export const mealLabels: Record<MealType, string> = {
  BREAKFAST: 'Breakfast (Nashta)',
  LUNCH: 'Lunch',
  DINNER: 'Dinner',
}

export const mealShortLabels: Record<MealType, string> = {
  BREAKFAST: 'Breakfast',
  LUNCH: 'Lunch',
  DINNER: 'Dinner',
}

export const menu: Record<
  MealType,
  { title: string; subtitle: string; items: string[]; image: string; imageAlt: string }
> = {
  BREAKFAST: {
    title: 'Breakfast Options',
    subtitle: 'Rotational & Fresh',
    image:
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Fresh Indian breakfast with idli and chutney',
    items: [
      'Idli with Sambar + Chutney',
      'Samosa (2 pieces)',
      'Poha',
      'Upma',
      'Dhokla',
      'White Peas (Matar) with Sev',
    ],
  },
  LUNCH: {
    title: 'Lunch',
    subtitle: 'Complete Home-style Thali',
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Homestyle Indian lunch thali with roti, dal and sabzi',
    items: [
      '4 Roti OR 3 Roti + Rice',
      '1 Seasonal Sabzi',
      'Dal',
      'Rice',
      'Salad / Pickle',
    ],
  },
  DINNER: {
    title: 'Dinner',
    subtitle: 'Light, Fresh & Comforting',
    image: '/images/dinner-roti-sabzi.jpg',
    imageAlt: 'Homemade Indian dinner with roti, paneer sabzi and rice',
    items: [
      '4 Roti',
      '1 Seasonal Sabzi',
      'Dal / Kadhi / Chole (rotational)',
      'Rice (optional)',
      'Salad / Pickle',
    ],
  },
}

export const sundaySpecial = {
  title: 'Sunday Special',
  subtitle: 'A little extra joy every Sunday',
  image:
    'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1200&q=80',
  imageAlt: 'Special paneer sabzi and sweet for Sunday',
  items: [
    'Special Paneer Sabzi',
    'One special sweet (Kheer / Halwa / Seasonal Sweet)',
  ],
}

export const whyChoose = [
  {
    title: 'Reusable Steel Tiffin',
    text: 'Provided by us — hygienic, durable, and plastic-free.',
  },
  {
    title: 'Fresh & Hygienic',
    text: 'Homemade vegetarian food prepared daily with clean kitchen standards.',
  },
  {
    title: 'Free Delivery',
    text: 'Delivered across our stated service area in Bhopal at no extra charge.',
  },
  {
    title: 'Flexible Plans',
    text: 'Monthly subscriptions or day-wise thalis — choose what fits your routine.',
  },
]

export const highlights = [
  { title: 'Reusable Steel Tiffin', text: 'Provided by us — no plastic' },
  { title: 'Free Delivery', text: 'Within our 2–3 km service area' },
  { title: 'Fresh & Hygienic', text: 'Clean kitchen, quality ingredients daily' },
  { title: 'Pure Vegetarian', text: '100% homemade vegetarian food' },
]

export const heroImage = {
  src: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1600&q=80',
  alt: 'Colorful homemade Indian vegetarian thali',
}

export const policies = [
  '50% advance at the time of subscription',
  'Remaining 50% at the end of the month',
  'Prior cancellation (1 day before) — meal credit will be given',
  'Same-day cancellation — no credit',
  'Operating days: Monday to Sunday (7 days a week)',
]

export const referralOffer = {
  badge: 'Referral Offer',
  title: 'Dost ko refer karein, dono ko ₹100 off!',
  text: 'Jo dost aapke referral se monthly tiffin plan lega, use aur aapko dono ko agle mahine ke bill mein ₹100 ka discount (ya 1 free meal) milega.',
}

export const feedbackCategories = [
  { value: 'OVERALL', label: 'Overall' },
  { value: 'TASTE', label: 'Taste & Quality' },
  { value: 'DELIVERY', label: 'Delivery Time' },
  { value: 'HYGIENE', label: 'Hygiene & Tiffin' },
  { value: 'PORTION', label: 'Portion Size' },
]

export function whatsappUrl(message: string): string {
  return `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`
}

export function planWhatsAppMessage(plan: Plan): string {
  if (plan.kind === 'daywise') {
    return `Hello Daily Zaika, mujhe ${plan.badge} (${plan.name} - ${plan.priceLabel}) ke baare mein jaankari chahiye.`
  }
  return `Hello Daily Zaika, mujhe ${plan.badge} (${plan.name} - ${plan.priceLabel}) ke baare mein jaankari chahiye.`
}
