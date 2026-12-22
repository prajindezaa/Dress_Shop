"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { LOGO_IMAGE } from "@/data/catalog";
import { AnimatePresence, motion } from "motion/react";
import {
  LayoutDashboard,
  ShoppingBag,
  Shirt,
  Boxes,
  Users,
  Ticket,
  FolderTree,
  BarChart3,
  Activity,
  Settings,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Command,
  User,
  ExternalLink,
  MoreHorizontal,
  X,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

interface AdminNavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  color: string;
  bg: string;
  badgeKey?: "pending" | "lowStock";
}

export const ADMIN_GROUPS: { heading: string; items: AdminNavItem[] }[] = [
  {
    heading: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard, color: "text-violet-500", bg: "bg-violet-500/15" },
    ],
  },
  {
    heading: "Sales",
    items: [
      { label: "Orders", href: "/admin/orders", icon: ShoppingBag, color: "text-orange-500", bg: "bg-orange-500/15", badgeKey: "pending" as const },
      { label: "Customers", href: "/admin/customers", icon: Users, color: "text-sky-500", bg: "bg-sky-500/15" },
      { label: "Offers", href: "/admin/offers", icon: Ticket, color: "text-pink-500", bg: "bg-pink-500/15" },
    ],
  },
  {
    heading: "Catalog",
    items: [
      { label: "Products", href: "/admin/products", icon: Shirt, color: "text-teal-500", bg: "bg-teal-500/15" },
      { label: "Inventory", href: "/admin/inventory", icon: Boxes, color: "text-amber-500", bg: "bg-amber-500/15", badgeKey: "lowStock" as const },
      { label: "Categories", href: "/admin/categories", icon: FolderTree, color: "text-cyan-500", bg: "bg-cyan-500/15" },
    ],
  },
  {
    heading: "Insights",
    items: [
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3, color: "text-indigo-500", bg: "bg-indigo-500/15" },
      { label: "Activity", href: "/admin/activity-log", icon: Activity, color: "text-rose-500", bg: "bg-rose-500/15" },
    ],
  },
  {
    heading: "System",
    items: [
      { label: "Notifications", href: "/admin/notifications", icon: Bell, color: "text-emerald-500", bg: "bg-emerald-500/15" },
      { label: "Settings", href: "/admin/settings", icon: Settings, color: "text-slate-500", bg: "bg-slate-500/15" },
    ],
  },
];

const ALL_ITEMS = ADMIN_GROUPS.flatMap((g) => g.items);

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("sf-admin-sidebar-collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [dark, setDark] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const next = !c;
      try {
        localStorage.setItem("sf-admin-sidebar-collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    let gPressed = false;
    let gTimer: ReturnType<typeof setTimeout> | null = null;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === "g") {
        gPressed = true;
        if (gTimer) clearTimeout(gTimer);
        gTimer = setTimeout(() => {
          gPressed = false;
        }, 800);
        return;
      }
      if (gPressed) {
        gPressed = false;
        if (k === "o") router.push("/admin/orders");
        if (k === "p") router.push("/admin/products");
        if (k === "d") router.push("/admin");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!url || url === "your-project-url") return;
    const supabase = createBrowserSupabaseClient();
    const fetchCounts = async () => {
      const [ordRes, varRes] = await Promise.all([
        supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["placed", "confirmed"]),
        supabase.from("product_variants").select("id", { count: "exact", head: true }).lte("stock", 5),
      ]);
      setPendingCount(ordRes.count ?? 0);
      setLowStockCount(varRes.count ?? 0);
    };
    fetchCounts();
    const ch = supabase
      .channel("admin-shell-badges")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, fetchCounts)
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  const handleLogout = async () => {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    document.cookie = "sb-access-token=; path=/; max-age=0";
    router.push("/admin/login");
  };

  const filteredModules = ALL_ITEMS.filter((m) =>
    m.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div
      className={`admin-theme min-h-dvh overflow-x-hidden flex bg-[var(--admin-bg)] text-[var(--admin-text)] transition-colors duration-200 ${
        dark ? "dark" : ""
      }`}
    >
      {/* Desktop Collapsible Sidebar (264px -> 76px) */}
      <aside
        aria-label="Admin Navigation"
        className={`hidden md:flex shrink-0 flex-col border-r border-[var(--admin-border)] bg-[var(--admin-sidebar)] transition-[width] duration-200 ${
          collapsed ? "w-[76px]" : "w-[264px]"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-[var(--admin-border)]">
          <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[var(--admin-border)] bg-white">
              <Image src={LOGO_IMAGE} alt="Sunday Fit" fill sizes="32px" className="object-cover" />
            </div>
            {!collapsed && (
              <span className="font-display text-xl font-semibold tracking-tight truncate">
                Sunday Fit
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label="Toggle sidebar"
            className="rounded-lg p-1.5 hover:bg-[var(--admin-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Search Field -> Ctrl+K */}
        <div className="px-3 pt-3">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            aria-label="Open command search"
            className="flex h-10 w-full items-center justify-between rounded-xl border border-[var(--admin-border)] bg-[var(--admin-bg)] px-3 text-xs text-[var(--admin-muted)] hover:bg-[var(--admin-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 shrink-0" />
              {!collapsed && <span>Search...</span>}
            </span>
            {!collapsed && (
              <kbd className="rounded bg-[var(--admin-hover)] px-1.5 py-0.5 text-[10px]">
                ⌘K
              </kbd>
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto space-y-4 p-3">
          {ADMIN_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-1">
              {!collapsed && (
                <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] opacity-50">
                  {group.heading}
                </p>
              )}
              {group.items.map((mod) => {
                const Icon = mod.icon;
                const active = pathname === mod.href;
                const badge =
                  "badgeKey" in mod && mod.badgeKey === "pending"
                    ? pendingCount
                    : "badgeKey" in mod && mod.badgeKey === "lowStock"
                    ? lowStockCount
                    : 0;
                return (
                  <Link
                    key={mod.href}
                    href={mod.href}
                    title={collapsed ? mod.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex h-11 items-center justify-between rounded-xl px-3 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] ${
                      active
                        ? "bg-[var(--admin-accent-soft)] text-[var(--admin-accent)]"
                        : "text-[var(--admin-muted)] hover:bg-[var(--admin-hover)] hover:text-[var(--admin-text)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-nav-pill"
                        className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-current"
                      />
                    )}
                    <span className="flex items-center gap-3">
                      <Icon className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${mod.color}`} />
                      {!collapsed && <span>{mod.label}</span>}
                    </span>
                    {!collapsed && badge > 0 && (
                      <span className="rounded-full bg-[#D95D24] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[var(--admin-border)] space-y-2">
          {!collapsed && (
            <Link
              href="/"
              target="_blank"
              className="flex h-10 items-center justify-between rounded-xl border border-[var(--admin-border)] px-3 text-xs font-medium text-[var(--admin-text)] hover:bg-[var(--admin-hover)]"
            >
              <span>View Store</span>
              <ExternalLink className="h-3.5 w-3.5 text-[var(--admin-muted)]" />
            </Link>
          )}
          <div className="flex items-center justify-between px-2 py-1">
            {!collapsed && (
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14213D] text-white text-xs">
                  A
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">Admin</p>
                  <p className="text-[10px] opacity-60">Owner</p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign Out"
              className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        <header
          className={`sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 sm:px-8 backdrop-blur-md ${
            dark ? "border-white/10 bg-[#0B1120]/85" : "border-[#E4DDD0] bg-white/85"
          }`}
        >
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs ${
              dark ? "border-white/15 bg-white/5 text-slate-300" : "border-[#E4DDD0] bg-[#F8F7F4] text-[#4A5568]"
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search or jump...</span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded bg-black/10 px-1.5 py-0.5 text-[10px]">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/notifications"
              aria-label="Notifications"
              className="relative rounded-xl p-2 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Bell className="h-4.5 w-4.5" />
              {pendingCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
              )}
            </Link>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle theme"
              className="rounded-xl p-2 hover:bg-black/5 dark:hover:bg-white/10"
            >
              {dark ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            <Link
              href="/admin/settings"
              aria-label="Profile menu"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#14213D] text-white"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 p-4 sm:p-8"
        >
          {children}
        </motion.main>
      </div>

      {/* Mobile Bottom Navigation (4 main + More) */}
      <nav
        aria-label="Mobile Navigation"
        className={`md:hidden fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t py-2 ${
          dark ? "border-white/10 bg-[#111827]" : "border-[#E4DDD0] bg-white"
        }`}
      >
        {ALL_ITEMS.slice(0, 4).map((mod) => {
          const Icon = mod.icon;
          const active = pathname === mod.href;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] ${
                active ? mod.color : "opacity-60"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{mod.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] opacity-70"
        >
          <MoreHorizontal className="h-4.5 w-4.5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Sheet */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 md:hidden"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-[#E4DDD0] bg-white p-5 text-[#14213D] md:hidden"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E4DDD0]">
                <span className="font-display text-xl font-medium">More Modules</span>
                <button type="button" onClick={() => setMoreOpen(false)} aria-label="Close">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {ALL_ITEMS.slice(4).map((m) => {
                  const Icon = m.icon;
                  return (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setMoreOpen(false)}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-[#E4DDD0] p-3 text-center text-xs"
                    >
                      <Icon className={`h-4.5 w-4.5 ${m.color}`} />
                      <span>{m.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Ctrl+K Command Menu */}
      <AnimatePresence>
        {cmdOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCmdOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              className="fixed inset-x-4 top-24 z-50 mx-auto max-w-md rounded-2xl border border-[#E4DDD0] bg-white p-4 text-[#14213D] shadow-2xl"
            >
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to module..."
                className="w-full border-b border-[#E4DDD0] pb-2.5 text-sm focus:outline-none"
              />
              <div className="mt-2 max-h-64 overflow-y-auto space-y-1">
                {filteredModules.map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.href}
                      type="button"
                      onClick={() => {
                        setCmdOpen(false);
                        router.push(m.href);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-[#F8F7F4]"
                    >
                      <Icon className={`h-4 w-4 ${m.color}`} />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
