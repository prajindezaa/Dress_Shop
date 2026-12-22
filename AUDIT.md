# Sunday Fit — Storefront & Admin Audit

## Bugs & Missing States
1. **Admin Sidebar:** Lacked grouped headings (`Overview`, `Sales`, `Catalog`, `Insights`, `System`), `localStorage` collapse state, collapsed tooltips, live pending-order & low-stock badges, `View Store` link, and `G`+`O`/`P`/`D` keyboard shortcuts.
2. **Loading & Error States:** Missing route-level `loading.tsx` skeletons for `/admin/*` routes, missing `error.tsx` error boundaries, and missing custom `not-found.tsx`.
3. **Environment Documentation:** Missing `.env.example` documenting required Supabase keys.
4. **Order Tracking Route:** Storefront has `/order-tracking`; adding `/track-order` alias ensures both URLs work.
5. **SEO & PWA:** Missing `src/app/sitemap.ts` and `public/manifest.json` for installable Admin PWA.
6. **WhatsApp Quick-Share:** Order detail page needs a `wa.me` quick-share button to message customers with their order details.
