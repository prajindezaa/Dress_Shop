# Sunday Fit — Connection Audit

| Feature | Storefront | Database table | Admin page | Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Orders List** | `/checkout` (`POST /api/orders` -> `place_order`) | `public.orders` | `/admin/orders` | Connected | Live Realtime + client fetch |
| **Order Detail** | `/track-order` (`POST /api/orders/track`) | `public.orders`, `public.order_items`, `public.order_status_history`, `public.order_notes` | `/admin/orders/[id]` | Connected | Dynamic `connection()` + not-found state |
| **Customers** | `/checkout` (`trg_sync_customer_from_order`) | `public.customers`, `public.customer_addresses` | `/admin/customers`, `/admin/customers/[id]` | Connected | Auto-synced on order insert |
| **Dashboard KPIs & Charts** | N/A | `public.orders`, `public.customers`, `public.product_variants` | `/admin` | Connected | `admin_dashboard_summary()` + Realtime |
| **Analytics** | N/A | `public.orders`, `public.order_items` | `/admin/analytics` | Connected | `admin_sales_by_day()`, `admin_top_products()` |
| **Products & Variants** | `/shop`, `/product/[slug]` | `public.products`, `public.product_variants`, `public.product_images` | `/admin/products`, `/new`, `/[id]/edit` | Connected | Admin CRUD + Storage upload |
| **Inventory** | `/product/[slug]` | `public.product_variants`, `public.stock_movements` | `/admin/inventory` | Connected | `adjust_stock()` RPC + low-stock view |
| **Categories** | `/`, `/shop` | `public.categories` | `/admin/categories` | Connected | Visibility + sort order |
| **Offers / Coupons** | `/cart`, `/checkout` | `public.coupons`, `public.coupon_redemptions` | `/admin/offers` | Connected | `validate_coupon()` RPC |
| **Newsletter** | Footer (`NewsletterBlock.tsx`) | `public.newsletter` | `/admin/subscribers` | Connected | RLS + `/admin/subscribers` |
| **Notifications** | N/A | `public.notifications`, `public.push_tokens` | `/admin/notifications` | Connected | Triggers + `send-push` Edge Function |
| **Settings & Activity Log** | `/`, `/shipping-returns` | `public.settings`, `public.site_content`, `public.activity_log` | `/admin/settings`, `/admin/activity-log`, `/admin/profile` | Connected | RLS + audit trail |
