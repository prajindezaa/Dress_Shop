import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
