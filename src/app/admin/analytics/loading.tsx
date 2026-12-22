import { AdminSkeleton } from "@/components/admin/ui";

export default function AnalyticsLoading() {
  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl admin-shimmer" />
        ))}
      </div>
      <AdminSkeleton rows={4} />
    </div>
  );
}
