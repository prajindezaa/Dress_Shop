import { AdminSkeleton } from "@/components/admin/ui";

export default function ProductsLoading() {
  return (
    <div className="p-8 space-y-6">
      <div className="h-10 w-48 rounded-xl admin-shimmer" />
      <AdminSkeleton rows={6} />
    </div>
  );
}
