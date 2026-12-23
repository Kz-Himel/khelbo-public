"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/Button";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Suspense } from "react";
import { PageSpinner } from "@/components/Spinner";
import type { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isPlayer = pathname.startsWith("/dashboard/player");
  const isOwner = pathname.startsWith("/dashboard/owner");
  const _isAdmin = pathname.startsWith("/dashboard/admin");

  const navItems = isPlayer
    ? [
        { href: "/dashboard/player", label: "Overview", icon: "📊" },
        { href: "/dashboard/player/bookings", label: "My Bookings", icon: "📅" },
        { href: "/dashboard/player/payments", label: "Payments", icon: "💳" },
        { href: "/dashboard/player/profile", label: "Profile", icon: "👤" },
      ]
    : isOwner
    ? [
        { href: "/dashboard/owner", label: "Overview", icon: "📊" },
        { href: "/dashboard/owner/turfs", label: "My Turfs", icon: "🏟️" },
        { href: "/dashboard/owner/bookings", label: "Bookings", icon: "📅" },
        { href: "/dashboard/owner/earnings", label: "Earnings", icon: "💰" },
        { href: "/dashboard/owner/profile", label: "Profile", icon: "👤" },
      ]
    : [
        { href: "/dashboard/admin", label: "Overview", icon: "📊" },
        { href: "/dashboard/admin/users", label: "Users", icon: "👥" },
        { href: "/dashboard/admin/payments", label: "Payments", icon: "💳" },
        { href: "/dashboard/admin/settings", label: "Settings", icon: "⚙️" },
      ];

  const title = isPlayer ? "Player Dashboard" : isOwner ? "Owner Dashboard" : "Admin Dashboard";

  return (
    <div className="flex flex-col min-h-screen bg-night">
      <Navbar />
      
      <div className="flex flex-1 pt-16">
        <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-surface border-r border-line hidden lg:block">
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-line">
              <h2 className="font-heading font-semibold text-xl text-chalk">{title}</h2>
              <p className="text-muted text-sm mt-1">{user?.name}</p>
            </div>
            
            <nav className="flex-1 p-4 space-y-2" aria-label={`${title} navigation`}>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                    pathname === item.href
                      ? "bg-raised text-lime border border-lime/30"
                      : "text-muted hover:bg-raised hover:text-chalk"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t border-line">
              <Button 
                variant="ghost" 
                className="w-full justify-start text-coral hover:bg-coral/10"
                onClick={() => logout()}
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Log out
              </Button>
            </div>
          </div>
        </aside>

        <main className="flex-1 lg:ml-64 p-6 lg:p-8">
          <Suspense fallback={<PageSpinner />}>
            {children}
          </Suspense>
        </main>
      </div>

      <Footer />
    </div>
  );
}