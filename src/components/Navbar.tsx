"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/Button";

const navLinks = [
  { href: "/turfs", label: "Turfs" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/dashboard/admin"
      : user?.role === "OWNER"
        ? "/dashboard/owner"
        : "/dashboard/player";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-sm border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-16 gap-4 py-2">
          <Link href="/" className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal" aria-label="Khelbo home">
            <svg className="h-8 w-8 text-lime" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 7.5h18M6 7.5v9m12-9v9M3 16.5h18M9 7.5v9m6-9v9" />
            </svg>
            <span className="font-heading font-bold text-xl text-chalk">Khelbo</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-md px-1 py-1 ${
                  pathname === link.href ? "text-lime" : "text-muted"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {!loading && user ? (
              <>
                <Link href={dashboardHref} className="hidden sm:inline-flex min-h-11 items-center px-3 text-sm font-medium text-chalk hover:text-lime transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">
                  Dashboard
                </Link>
                <Button variant="outline" size="sm" onClick={() => void logout()}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" className="hidden sm:inline-flex min-h-11 items-center px-3 text-sm font-medium text-chalk hover:text-lime transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">
                  Log in
                </Link>
                <Link href="/register" className="inline-flex min-h-11 items-center px-4 py-2 text-sm font-medium bg-lime text-night rounded-full hover:bg-lime/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-night">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
