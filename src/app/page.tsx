import Link from "next/link";
import { Button } from "@/components/Button";
import { Card, CardContent } from "@/components/Card";
import { HomeHeroSearch } from "@/components/HomeHeroSearch";
import { FeaturedTurfs } from "@/components/FeaturedTurfs";

const sports = [
  {
    name: "Football",
    value: "FOOTBALL",
    description: "Full pitches and five-a-side grounds for every match day.",
    href: "/turfs?sportType=FOOTBALL",
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 3.5v3l2.6 1.9 2.9-.9M21 12h-3l-1.8 2.6.9 2.9M15.5 20.2 14 17.5h-4l-1.5 2.7M3 12h3l1.8 2.6-.9 2.9M6.5 7.5l2.9.9L12 6.5" />
        <path d="m9.4 8.4 5.2 0 1.6 4.9-4.2 3.1-4.2-3.1z" />
      </svg>
    ),
  },
  {
    name: "Badminton",
    value: "BADMINTON",
    description: "Indoor courts with clear lines and quick hourly slots.",
    href: "/turfs?sportType=BADMINTON",
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M7 4h10M7 8h10M7 12h10M7 16h10M7 20h10M9 4v16M15 4v16" />
      </svg>
    ),
  },
  {
    name: "Cricket",
    value: "CRICKET",
    description: "Practice nets and grounds ready for your next innings.",
    href: "/turfs?sportType=CRICKET",
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M7 20h10M8 17h8l-1-9H9l-1 9Z" />
        <path d="M10 8 14 4l2 2-4 4" />
        <circle cx="17.5" cy="17.5" r="2.5" />
      </svg>
    ),
  },
];

const steps = [
  {
    step: "01",
    title: "Find a turf",
    description: "Search by location, sport, and date. Compare price and open hours before you commit.",
  },
  {
    step: "02",
    title: "Book the slot",
    description: "Pick an available hour, confirm your details, and pay securely through Stripe checkout.",
  },
  {
    step: "03",
    title: "Show up and play",
    description: "Track booking status from your dashboard while the owner confirms your match slot.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0B1F1C_0%,#12302A_52%,#0B1F1C_100%)]" />
        <div className="absolute inset-0 opacity-[0.08]" aria-hidden="true" style={{ backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 72px, #EAF5EC 72px, #EAF5EC 144px)" }} />
        <svg className="absolute inset-0 h-full w-full opacity-[0.12]" viewBox="0 0 1200 700" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          <rect x="70" y="90" width="1060" height="520" stroke="#EAF5EC" strokeWidth="2" />
          <line x1="600" y1="90" x2="600" y2="610" stroke="#EAF5EC" strokeWidth="2" />
          <circle cx="600" cy="350" r="92" stroke="#EAF5EC" strokeWidth="2" />
          <circle cx="600" cy="350" r="4" fill="#EAF5EC" />
          <rect x="70" y="220" width="150" height="260" stroke="#EAF5EC" strokeWidth="2" />
          <rect x="980" y="220" width="150" height="260" stroke="#EAF5EC" strokeWidth="2" />
          <rect x="70" y="285" width="70" height="130" stroke="#EAF5EC" strokeWidth="2" />
          <rect x="1060" y="285" width="70" height="130" stroke="#EAF5EC" strokeWidth="2" />
        </svg>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <p className="inline-flex items-center rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-sm font-medium text-lime">
              Dhaka turfs, ready for match day
            </p>
            <h1 className="mt-6 font-heading text-4xl font-extrabold leading-[1.05] tracking-tight text-chalk sm:text-5xl lg:text-6xl text-balance">
              Book your next game.
              <span className="block text-lime">Under the lights.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-muted sm:text-xl">
              Find football, badminton, and cricket turfs with real availability. Pick a slot, pay securely, and get your booking confirmed.
            </p>
          </div>

          <HomeHeroSearch />

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/turfs">
              <Button size="lg">Browse all turfs</Button>
            </Link>
            <p className="text-sm text-muted">Or search by location, sport, and date above.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="sports-heading">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-teal">Choose your sport</p>
          <h2 id="sports-heading" className="mt-3 font-heading text-3xl font-bold text-chalk sm:text-4xl">Built for the games you play</h2>
          <p className="mt-3 text-muted">Football pitches, badminton courts, and cricket grounds. Same simple booking flow.</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {sports.map((sport) => (
            <Link key={sport.value} href={sport.href} className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">
              <Card variant="raised" padding="lg" className="h-full transition-transform duration-200 group-hover:-translate-y-1 group-hover:border-lime/40">
                <CardContent className="flex h-full flex-col gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime/10 text-lime border border-lime/20">
                    {sport.icon}
                  </div>
                  <div>
                    <h3 className="font-heading text-2xl font-semibold text-chalk">{sport.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{sport.description}</p>
                  </div>
                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-teal">
                    Browse {sport.name.toLowerCase()} turfs
                    <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium uppercase tracking-[0.16em] text-teal">Featured turfs</p>
              <h2 className="mt-3 font-heading text-3xl font-bold text-chalk sm:text-4xl">Fresh listings from the ground</h2>
              <p className="mt-3 text-muted">Real turfs from owners on Khelbo. Pick one and check available slots.</p>
            </div>
            <Link href="/turfs" className="inline-flex min-h-11 items-center text-sm font-medium text-teal hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-md">
              View all turfs
            </Link>
          </div>
          <div className="mt-10">
            <FeaturedTurfs />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="how-heading">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-teal">How it works</p>
          <h2 id="how-heading" className="mt-3 font-heading text-3xl font-bold text-chalk sm:text-4xl">Three steps to kickoff</h2>
          <p className="mt-3 text-muted">No phone calls. No guessing. Just a clear booking flow.</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((item) => (
            <Card key={item.step} variant="default" padding="lg" className="relative overflow-hidden">
              <div className="absolute right-4 top-3 font-heading text-5xl font-extrabold text-line/70" aria-hidden="true">{item.step}</div>
              <CardContent className="relative flex flex-col gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-lime text-sm font-bold text-night">{item.step}</span>
                <h3 className="font-heading text-xl font-semibold text-chalk">{item.title}</h3>
                <p className="text-sm leading-6 text-muted">{item.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-8 sm:p-10">
          <div className="absolute inset-0 opacity-[0.07]" aria-hidden="true" style={{ backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 56px, #EAF5EC 56px, #EAF5EC 112px)" }} />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium uppercase tracking-[0.16em] text-teal">For turf owners</p>
              <h2 className="mt-3 font-heading text-3xl font-bold text-chalk sm:text-4xl">Got a turf? Fill your slots.</h2>
              <p className="mt-3 text-muted">List your ground, set your hours and price, and manage bookings from one dashboard.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/register">
                <Button size="lg">List your turf</Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg">Owner sign in</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
