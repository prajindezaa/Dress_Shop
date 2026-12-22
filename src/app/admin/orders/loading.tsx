import { AdminSkeleton } from "@/components/admin/ui";

export default function OrdersLoading() {
  return (
    <div className="p-8 space-y-6">
      <div className="h-10 w-56 rounded-xl admin-shimmer" />
      <AdminSkeleton rows={8} />
    </div>
  );
}
