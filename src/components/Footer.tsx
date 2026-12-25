"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal" aria-label="Khelbo home">
              <svg className="h-8 w-8 text-lime" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 7.5h18M6 7.5v9m12-9v9M3 16.5h18M9 7.5v9m6-9v9" />
              </svg>
              <span className="font-heading text-xl font-bold text-chalk">Khelbo</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-muted">
              Book football, badminton, and cricket turfs in Dhaka. Find a slot, pay securely, and get on the pitch.
            </p>
          </div>

          <nav aria-label="Explore">
            <h2 className="font-heading text-base font-semibold text-chalk">Explore</h2>
            <ul className="mt-3 space-y-2">
              <li><Link href="/turfs" className="text-sm text-muted transition-colors hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm">Browse turfs</Link></li>
              <li><Link href="/turfs?sportType=FOOTBALL" className="text-sm text-muted transition-colors hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm">Football</Link></li>
              <li><Link href="/turfs?sportType=BADMINTON" className="text-sm text-muted transition-colors hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm">Badminton</Link></li>
              <li><Link href="/turfs?sportType=CRICKET" className="text-sm text-muted transition-colors hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm">Cricket</Link></li>
            </ul>
          </nav>

          <nav aria-label="Account">
            <h2 className="font-heading text-base font-semibold text-chalk">Account</h2>
            <ul className="mt-3 space-y-2">
              <li><Link href="/login" className="text-sm text-muted transition-colors hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm">Log in</Link></li>
              <li><Link href="/register" className="text-sm text-muted transition-colors hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm">Sign up</Link></li>
              <li><Link href="/dashboard" className="text-sm text-muted transition-colors hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm">Dashboard</Link></li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">© {new Date().getFullYear()} Khelbo. All rights reserved.</p>
          <p className="text-sm text-muted">Made for sports lovers in Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
