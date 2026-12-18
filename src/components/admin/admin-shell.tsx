"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FolderTree, Handshake, LayoutDashboard, LogOut, Menu, MessageSquareText,
  Newspaper, Package, ShieldCheck, Tags, Users, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminAuthTimeout, getSession, logout, roleLabels, type AdminUser } from "@/lib/admin";
import { Logo } from "@/components/site/logo";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard; roles?: string[] };

const nav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package, roles: ["super_admin", "product_manager"] },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, roles: ["super_admin", "product_manager"] },
  { href: "/admin/brands", label: "Brands", icon: Tags, roles: ["super_admin", "product_manager"] },
  { href: "/admin/orders", label: "Order enquiries", icon: Handshake, roles: ["super_admin", "sales"] },
  { href: "/admin/contacts", label: "Contact enquiries", icon: MessageSquareText, roles: ["super_admin", "sales"] },
  { href: "/admin/content", label: "Website content", icon: Newspaper, roles: ["super_admin", "content"] },
  { href: "/admin/collections", label: "Collections", icon: FolderTree, roles: ["super_admin", "product_manager", "content"] },
  { href: "/admin/editorial", label: "FAQs & SEO", icon: Newspaper, roles: ["super_admin", "content"] },
  { href: "/admin/banners", label: "Banners & testimonials", icon: Newspaper, roles: ["super_admin", "content"] },
  { href: "/admin/staff", label: "Staff", icon: Users, roles: ["super_admin"] },
  { href: "/admin/audit", label: "Activity log", icon: ShieldCheck, roles: ["super_admin"] },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [sessionUnavailable, setSessionUnavailable] = useState(false);
  const [sessionAttempt, setSessionAttempt] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const loginHref = `/login?next=${encodeURIComponent(pathname)}`;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), adminAuthTimeout);
    getSession(controller.signal)
      .then((session) => {
        if (!active) return;
        if (!session.authenticated || !session.user) {
          window.location.replace(loginHref);
          return;
        }
        setUser(session.user);
      })
      .catch(() => {
        if (active) setSessionUnavailable(true);
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [loginHref, sessionAttempt]);

  async function signOut() {
    try { await logout(); } catch { /* ignore */ }
    router.replace("/login");
    router.refresh();
  }

  if (!user || sessionUnavailable) return (
    <div className="flex min-h-screen items-center justify-center bg-ivory/40 px-6">
      <div className="max-w-sm text-center">
        {sessionUnavailable ? (
          <>
            <h1 className="font-display text-2xl text-navy">Couldn’t verify your session</h1>
            <p className="mt-3 text-sm text-navy/65" role="alert">The admin service didn’t respond. Try connecting again.</p>
            <button type="button" className="btn-outline mt-5" onClick={() => {
              setSessionUnavailable(false);
              setUser(null);
              setSessionAttempt((attempt) => attempt + 1);
            }}>Retry session</button>
          </>
        ) : (
          <>
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-navy/20 border-t-gold" aria-hidden="true" />
            <p className="mt-4 text-sm text-navy/60" role="status">Verifying session…</p>
          </>
        )}
        <p className="mt-4 text-sm"><a href={loginHref} className="font-semibold text-navy underline">Go to sign-in</a></p>
      </div>
    </div>
  );

  const items = nav.filter((item) => !item.roles || item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-mist">
      <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-navy/10 bg-white transition-transform lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-[76px] items-center justify-between border-b border-navy/10 px-5"><Logo compact /><button onClick={() => setMobileOpen(false)} className="lg:hidden"><X className="h-5 w-5" /></button></div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-navy/35">Management</p>
          {items.map((item) => {
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={cn("flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition", active ? "bg-navy text-white" : "text-navy/65 hover:bg-ivory hover:text-navy")}>
                <item.icon className="h-4 w-4" />{item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-navy/10 p-4">
          <p className="truncate text-sm font-semibold text-navy">{user?.full_name || user?.email}</p>
          <p className="mt-0.5 text-xs text-navy/45">{user ? roleLabels[user.role] || user.role : ""}</p>
          <button onClick={signOut} className="mt-4 flex items-center gap-2 text-xs font-semibold text-red-700 hover:underline"><LogOut className="h-4 w-4" />Sign out</button>
        </div>
      </aside>

      {mobileOpen && <div className="fixed inset-0 z-40 bg-navy/50 lg:hidden" onClick={() => setMobileOpen(false)} />}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-navy/10 bg-white/95 px-5 backdrop-blur lg:px-9">
          <div className="flex items-center gap-3"><button className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button><h1 className="font-display text-xl text-navy">Paris Admin</h1></div>
          <div className="flex items-center gap-4">
            <Link href="/" target="_blank" className="hidden text-xs font-semibold text-navy/60 hover:text-gold-dark sm:block">View Website ↗</Link>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/20 text-xs font-bold text-navy">{(user?.full_name || user?.email || "A").slice(0, 2).toUpperCase()}</span>
          </div>
        </header>
        <div className="p-5 lg:p-9">{children}</div>
      </div>
    </div>
  );
}
