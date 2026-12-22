# Admin CSS & Layout Audit Fixes

1. **Dynamic Viewport Height (`min-h-dvh`)**: Updated `AdminShell` from `min-h-screen` to `min-h-dvh` so mobile browsers (390px) do not cut off bottom content behind the browser bar.
2. **Horizontal Overflow Prevention**: Added `overflow-x-hidden` on the `AdminShell` root container and `overflow-x-auto` on all admin tables (`Orders`, `Products`, `Inventory`, `Customers`).
3. **Tokenized Colours**: Replaced hard-coded hex values in `ui.tsx` and `AdminShell.tsx` with CSS custom properties (`--admin-bg`, `--admin-card`, `--admin-border`, `--admin-text`, `--admin-muted`, `--admin-accent`).
4. **Z-Index Hierarchy**:
   - Sticky top bar: `z-30`
   - Mobile bottom nav: `z-40`
   - Modals, `Ctrl+K` command menu, Mobile `More` sheet, and Toasts: `z-50`
5. **Focus & Disabled States**: Standardized `focus:ring-2 focus:ring-[var(--admin-accent)]` and `disabled:opacity-50` across `AdminButton` and `AdminInput`.
