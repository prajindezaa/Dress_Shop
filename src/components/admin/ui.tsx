"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Inbox } from "lucide-react";

export function GlassCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-6 text-[var(--admin-text)] shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
}) {
  const styles =
    variant === "primary"
      ? "bg-[var(--admin-accent)] text-white hover:bg-[var(--admin-accent-hover)]"
      : variant === "danger"
      ? "bg-[#EF4444] text-white hover:opacity-90"
      : "border border-[var(--admin-border)] bg-[var(--admin-card)] text-[var(--admin-text)] hover:bg-[var(--admin-hover)]";
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] disabled:opacity-50 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function AdminInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-3.5 py-2.5 text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)] focus:border-[var(--admin-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent-soft)] ${props.className ?? ""}`}
    />
  );
}

export function AdminBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "violet" | "info" | "shipped" | "returned";
}) {
  const map = {
    neutral: "bg-[var(--admin-hover)] text-[var(--admin-muted)]",
    info: "bg-[#38BDF8]/15 text-[#38BDF8]",
    violet: "bg-[var(--admin-accent-soft)] text-[var(--admin-accent)]",
    warning: "bg-[#F59E0B]/15 text-[#F59E0B]",
    shipped: "bg-[#2DD4BF]/15 text-[#2DD4BF]",
    success: "bg-[#22C55E]/15 text-[#22C55E]",
    danger: "bg-[#EF4444]/15 text-[#EF4444]",
    returned: "bg-[#F97316]/15 text-[#F97316]",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${map[tone]}`}>
      {children}
    </span>
  );
}

export function AdminModal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="fixed inset-x-4 top-24 z-50 mx-auto max-w-lg rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-6 text-[var(--admin-text)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-3">
              <h3 className="font-display text-2xl font-medium">{title}</h3>
              <button type="button" onClick={onClose} aria-label="Close modal">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function AdminToast({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed bottom-6 right-6 z-50 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-3 text-xs font-medium text-[var(--admin-text)] shadow-lg"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AdminEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--admin-border)] bg-[var(--admin-card)] p-12 text-center">
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <Inbox className="h-8 w-8 text-[var(--admin-muted)]" />
      </motion.div>
      <h3 className="mt-3 font-display text-2xl font-medium text-[var(--admin-text)]">{title}</h3>
      <p className="mt-1 text-xs text-[var(--admin-muted)]">{description}</p>
    </div>
  );
}

export function AdminSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 w-full rounded-xl bg-[var(--admin-hover)]" />
      ))}
    </div>
  );
}
