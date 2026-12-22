# Sunday Fit — Project Rules & Guidelines

## Brand & Audience
- **Brand:** Sunday Fit
- **Target Audience:** Indian shoppers aged 18–30
- **Catalog:** Men's and women's casual wear
- **Currency:** Indian Rupees (`₹`) with Indian number grouping (`₹1,25,000`) and IST dates

## Tech Stack
- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Animation:** Motion (Framer Motion)
- **Backend / Auth / DB:** Supabase
- **Deployment:** Vercel

## Common Rules (Admin & Storefront)
- Use the real table and column names already in this project. Never use mock or hard-coded data. Never read data from `src/data` files.
- Every admin page: dynamic rendering (never stale cache), skeleton loading (`loading.tsx`), empty state, error state with "Try again", and errors shown in the UI and logged. Never show `0` when a query failed.
- Every admin change must write a row to `public.activity_log` (who, what, when, record id).
- All admin data access goes through server code and is checked with `public.is_admin()`. No service-role key in browser code.
- Prices, stock and totals are always calculated on the server from the database.
- Mobile first; use the admin colour tokens; use Indian rupee format (`₹1,25,000`) and IST dates.
- Each task ends with: what changed, the SQL file name, and a test checklist.

## Performance & Motion Rules
- Animate **only** `transform` and `opacity` properties
- Respect `prefers-reduced-motion` (`useReducedMotion` / CSS media query)
- Lazy-load images (`loading="lazy"` / `next/image` defaults)
- **No dark patterns:** No fake reviews, no fake countdown timers, and no fake stock warnings.
