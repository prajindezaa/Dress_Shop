import { GlassCard, AdminButton, AdminInput, AdminBadge } from "@/components/admin/ui";

const CHART_PALETTE = [
  "#7C6CF6",
  "#2DD4BF",
  "#F59E0B",
  "#38BDF8",
  "#F472B6",
  "#A3E635",
];

export default function AdminStyleguidePage() {
  return (
    <div className="space-y-8">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--admin-accent)] font-semibold">
            Design Tokens
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium">
            Admin Styleguide (Toggle Light/Dark in Top Bar)
          </h1>
        </div>

        <GlassCard className="space-y-4">
          <h2 className="font-display text-2xl font-medium">Buttons &amp; Inputs</h2>
          <div className="flex flex-wrap gap-3">
            <AdminButton variant="primary">Primary Action</AdminButton>
            <AdminButton variant="secondary">Secondary</AdminButton>
            <AdminButton variant="danger">Danger</AdminButton>
          </div>
          <div className="max-w-sm">
            <AdminInput placeholder="Tokenized input field..." />
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h2 className="font-display text-2xl font-medium">Status Badges</h2>
          <div className="flex flex-wrap gap-2">
            <AdminBadge tone="info">New</AdminBadge>
            <AdminBadge tone="violet">Confirmed</AdminBadge>
            <AdminBadge tone="warning">Packed</AdminBadge>
            <AdminBadge tone="shipped">Shipped</AdminBadge>
            <AdminBadge tone="success">Delivered</AdminBadge>
            <AdminBadge tone="danger">Cancelled</AdminBadge>
            <AdminBadge tone="returned">Returned</AdminBadge>
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h2 className="font-display text-2xl font-medium">Chart Palette</h2>
          <div className="flex flex-wrap gap-3">
            {CHART_PALETTE.map((hex) => (
              <div key={hex} className="flex items-center gap-2 rounded-xl border border-[var(--admin-border)] px-3 py-2 text-xs">
                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: hex }} />
                <span>{hex}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
  );
}
