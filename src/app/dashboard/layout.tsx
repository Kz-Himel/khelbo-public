"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/Button";
import { Navbar } from "@/components/Navbar";
import { Suspense, useState } from "react";
import { PageSpinner } from "@/components/Spinner";
import type { ReactNode } from "react";

type NavItem = { href: string; label: string };

function NavIcon({ label }: { label: string }) {
  const common = "h-5 w-5 shrink-0";
  switch (label) {
    case "Overview":
      return <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6h7v5H4V6zm9 0h7v5h-7V6zM4 13h7v5H4v-5zm9 0h7v5h-7v-5z" /></svg>;
    case "My Bookings":
    case "Bookings":
      return <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3M5 11h14M5 7h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2z" /></svg>;
    case "Payments":
      return <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h2m-4 4h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
    case "Profile":
      return <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 8 0 0116 0" /></svg>;
    case "My Turfs":
      return <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 7h18M5 7v10m14-10v10M3 17h18M9 7v10m6-10v10" /></svg>;
    case "Earnings":
      return <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8c-2.21 0-4 1.343-4 3s1.79 3 4 3 4 1.343 4 3-1.79 3-4 3m0-12V6m0 14v-2M4 12h16" /></svg>;
    case "Users":
      return <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20v-1a4 4 0 00-4-4H5a4 4 0 00-4 4v1m16 0h6v-1a4 4 0 00-7-3.87M13 7a4 4 0 11-8 0 4 4 0 018 0zm7 1a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
    case "Settings":
      return <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10.5 4h3l.6 2.1a7 7 0 011.7 1l2-.7 1.5 2.6-1.5 1.5a7.2 7.2 0 010 2l1.5 1.5-1.5 2.6-2-.7a7 7 0 01-1.7 1l-.6 2.1h-3l-.6-2.1a7 7 0 01-1.7-1l-2 .7L4.7 14l1.5-1.5a7.2 7.2 0 010-2L4.7 9 6.2 6.4l2 .7a7 7 0 011.7-1L10.5 4z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
    default:
      return <span className="h-5 w-5 shrink-0" aria-hidden="true" />;
  }
}

function NavLinks({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="space-y-2" aria-label="Dashboard navigation">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex min-h-11 items-center gap-3 px-4 py-3 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
              active
                ? "bg-raised text-lime border border-lime/30"
                : "text-muted hover:bg-raised hover:text-chalk"
            }`}
          >
            <NavIcon label={item.label} />
            <span className="font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPlayer = pathname.startsWith("/dashboard/player");
  const isOwner = pathname.startsWith("/dashboard/owner");

  const navItems: NavItem[] = isPlayer
    ? [
        { href: "/dashboard/player", label: "Overview" },
        { href: "/dashboard/player/bookings", label: "My Bookings" },
        { href: "/dashboard/player/payments", label: "Payments" },
        { href: "/dashboard/player/profile", label: "Profile" },
      ]
    : isOwner
      ? [
          { href: "/dashboard/owner", label: "Overview" },
          { href: "/dashboard/owner/turfs", label: "My Turfs" },
          { href: "/dashboard/owner/bookings", label: "Bookings" },
          { href: "/dashboard/owner/earnings", label: "Earnings" },
          { href: "/dashboard/owner/profile", label: "Profile" },
        ]
      : [
          { href: "/dashboard/admin", label: "Overview" },
          { href: "/dashboard/admin/users", label: "Users" },
          { href: "/dashboard/admin/payments", label: "Payments" },
          { href: "/dashboard/admin/settings", label: "Settings" },
        ];

  const title = isPlayer ? "Player Dashboard" : isOwner ? "Owner Dashboard" : "Admin Dashboard";

  return (
    <div className="min-h-screen bg-night">
      <Navbar />
      <div className="pt-16 lg:flex">
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-line lg:bg-surface lg:min-h-[calc(100vh-4rem)]">
          <div className="p-6 border-b border-line">
            <h2 className="font-heading font-semibold text-xl text-chalk">{title}</h2>
            <p className="text-muted text-sm mt-1 truncate">{user?.name}</p>
          </div>
          <div className="flex-1 p-4">
            <NavLinks items={navItems} pathname={pathname} />
          </div>
          <div className="p-4 border-t border-line">
            <Button
              variant="ghost"
              className="w-full justify-start text-coral hover:bg-coral/10"
              onClick={() => void logout()}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Log out
            </Button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="border-b border-line bg-surface/60 px-4 py-3 lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-heading font-semibold text-chalk truncate">{title}</p>
                <p className="text-xs text-muted truncate">{user?.name}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                aria-expanded={mobileOpen}
                aria-controls="mobile-dashboard-nav"
                onClick={() => setMobileOpen((v) => !v)}
              >
                {mobileOpen ? "Close menu" : "Menu"}
              </Button>
            </div>
            {mobileOpen && (
              <div id="mobile-dashboard-nav" className="mt-4 space-y-4">
                <NavLinks items={navItems} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
                <Button
                  variant="ghost"
                  className="w-full justify-start text-coral hover:bg-coral/10"
                  onClick={() => { setMobileOpen(false); void logout(); }}
                >
                  Log out
                </Button>
              </div>
            )}
          </div>

          <main className="p-4 sm:p-6 lg:p-8">
            <Suspense fallback={<PageSpinner />}>{children}</Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}
