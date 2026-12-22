import { AdminSkeleton } from "@/components/admin/ui";

export default function InventoryLoading() {
  return (
    <div className="p-8 space-y-6">
      <div className="h-10 w-52 rounded-xl admin-shimmer" />
      <AdminSkeleton rows={7} />
    </div>
  );
}
