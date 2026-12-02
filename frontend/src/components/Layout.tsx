import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MessageCircle, UtensilsCrossed } from 'lucide-react'
import { business, whatsappUrl } from '../data/content'

const navItems = [
  { to: '/#plans', label: 'Plans', hash: true },
  { to: '/#menu', label: 'Menu', hash: true },
  { to: '/#timings', label: 'Timings', hash: true },
  { to: '/suggest', label: 'Suggest a Dish', hash: false },
  { to: '/feedback', label: 'Reviews', hash: false },
  { to: '/#contact', label: 'Contact', hash: true },
]

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const waHref = whatsappUrl('Hello Daily Zaika, mujhe tiffin subscription ke baare mein jaankari chahiye.')

  return (
    <div className="flex min-h-screen flex-col bg-[#fdf8ee] text-[#2a2a20]">
      <header className="sticky top-0 z-30 border-b border-[#e8dcc4] bg-[#fdf8ee]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#2f6b3a]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2f6b3a] text-[#f7c873]">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <span>
              Daily<span className="text-[#c2410c]">Zaika</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-medium text-[#3d3a2e] md:flex">
            {navItems.map((item) =>
              item.hash ? (
                <a key={item.to} href={item.to} className="transition hover:text-[#c2410c]">
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`transition hover:text-[#c2410c] ${
                    pathname === item.to ? 'font-bold text-[#2f6b3a]' : ''
                  }`}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2f6b3a] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#25572f] hover:shadow-md"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>

        <nav className="flex gap-4 overflow-x-auto border-t border-[#e8dcc4] px-4 py-2 text-sm font-medium text-[#3d3a2e] md:hidden">
          {navItems.map((item) =>
            item.hash ? (
              <a key={item.to} href={item.to} className="whitespace-nowrap hover:text-[#c2410c]">
                {item.label}
              </a>
            ) : (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap hover:text-[#c2410c] ${
                  pathname === item.to ? 'font-bold text-[#2f6b3a]' : ''
                }`}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
      </header>

      <main className="flex flex-1 flex-col">{children}</main>

      <footer className="border-t border-[#25572f] bg-[#1f4a28] px-4 py-8 text-center text-sm text-white">
        <p className="font-semibold">
          {business.name} • Homemade Vegetarian Tiffin, {business.city}
        </p>
        <p className="mt-1 text-white/80">{business.kitchenAddress}</p>
        <p className="mt-2 text-xs text-white/70">Reusable steel tiffin • Fresh & hygienic • Free delivery</p>
      </footer>
    </div>
  )
}
