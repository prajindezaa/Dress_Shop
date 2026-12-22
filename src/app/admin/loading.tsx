import { AdminSkeleton } from "@/components/admin/ui";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#F8F7F4] p-8">
      <AdminSkeleton rows={6} />
    </div>
  );
}
