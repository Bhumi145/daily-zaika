export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER'

export type SuggestionStatus = 'PENDING' | 'PLANNED' | 'ADDED'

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
  perLabel: string
  features: string[]
  highlight?: boolean
}

export const plans: Plan[] = [
  {
    id: 'breakfast',
    badge: 'Plan 1',
    name: 'Breakfast Only',
    price: 999,
    perLabel: '₹33 per day',
    features: [
      '1 fresh & homemade breakfast daily',
      'Monday to Sunday (30 days)',
      'Free delivery within service area',
    ],
  },
  {
    id: 'lunch-dinner',
    badge: 'Plan 2',
    name: 'Lunch + Dinner',
    price: 3999,
    perLabel: '₹66 per meal',
    features: [
      '2 home-style meals daily',
      'Lunch + Dinner',
      'Monday to Sunday (30 days)',
      'Free delivery within service area',
    ],
  },
  {
    id: 'all-meals',
    badge: 'Plan 3',
    name: 'Breakfast + Lunch + Dinner',
    price: 4999,
    perLabel: '₹167 per day',
    features: [
      'All 3 meals daily',
      'Complete homemade meal plan',
      'Monday to Sunday (30 days)',
      'Free delivery within service area',
    ],
    highlight: true,
  },
]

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

export const menu: Record<MealType, { title: string; subtitle: string; items: string[] }> = {
  BREAKFAST: {
    title: 'Breakfast Options',
    subtitle: 'Rotational & Fresh',
    items: [
      'Idli with Sambar & Chutney',
      'Samosa (2 pcs)',
      'Bajiya / Pakora',
      'Poha (with Peanuts & Sev)',
      'Aalu Bonda (2 pcs)',
      'Aalu Paratha (with Curd / Pickle)',
      'Upma',
      'Veg. Chilla',
      'Sandwich',
      'and more...',
    ],
  },
  LUNCH: {
    title: 'Lunch',
    subtitle: 'Complete Home-style Thali',
    items: [
      '4 Roti / 3 Roti + Rice',
      '1 Seasonal Sabzi',
      'Dal',
      'Rice',
      'Salad / Pickle',
    ],
  },
  DINNER: {
    title: 'Dinner',
    subtitle: 'Light, Fresh & Comforting',
    items: [
      '4 Roti',
      '1 Sabzi (Seasonal)',
      'Dal / Kadhi / Chole (Rotational)',
      'Rice (Optional)',
      'Salad / Pickle',
    ],
  },
}

export const highlights = [
  { title: 'Reusable Steel Tiffin', text: 'Provided by us — no plastic' },
  { title: 'Free Delivery', text: 'Within our 2–3 km service area' },
  { title: 'Fresh & Hygienic', text: 'Clean kitchen, quality ingredients daily' },
  { title: 'Pure Vegetarian', text: '100% homemade vegetarian food' },
]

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
