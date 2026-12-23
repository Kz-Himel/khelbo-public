import Link from "next/link";
import { Button } from "@/components/Button";
import { Card, CardContent } from "@/components/Card";

export default function Home() {
  return (
    <div className="flex flex-col">
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,_var(--color-night)_0%,_var(--color-surface)_100%)]" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" aria-hidden="true" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-chalk mb-6 leading-tight">
            Book Your Perfect{" "}
            <span className="text-lime">Turf</span>{" "}
            in Seconds
          </h1>
          <p className="text-muted text-lg sm:text-xl max-w-2xl mx-auto mb-10">
            Find and book football, badminton, and cricket turfs in Dhaka. 
            Real-time availability, secure payments, instant confirmation.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/turfs">
              <Button size="lg">Browse Turfs</Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="lg">Become an Owner</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-heading font-bold text-3xl text-chalk mb-3">Popular Sports</h2>
          <p className="text-muted">Choose your game and find the perfect venue</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { name: "Football", icon: "⚽", href: "/turfs?sport=FOOTBALL" },
            { name: "Badminton", icon: "🏸", href: "/turfs?sport=BADMINTON" },
            { name: "Cricket", icon: "🏏", href: "/turfs?sport=CRICKET" },
          ].map((sport) => (
            <Link key={sport.name} href={sport.href}>
              <Card variant="raised" padding="lg" className="text-center hover:border-lime/50 transition-colors cursor-pointer">
                <CardContent className="flex flex-col items-center gap-4">
                  <div className="text-6xl">{sport.icon}</div>
                  <h3 className="font-heading font-semibold text-xl text-chalk">{sport.name}</h3>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-surface/50 rounded-3xl">
        <div className="text-center mb-12">
          <h2 className="font-heading font-bold text-3xl text-chalk mb-3">How It Works</h2>
          <p className="text-muted">Book your turf in 3 simple steps</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Search & Discover", desc: "Browse turfs by sport, location, price, and availability. Filter to find your perfect match." },
            { step: "02", title: "Book Your Slot", desc: "Select your date and time. Secure your booking with a quick Stripe payment." },
            { step: "03", title: "Play!", desc: "Get instant confirmation. Owner approves, and you're ready for match day." },
          ].map((item) => (
            <Card key={item.step} variant="default" padding="lg" className="text-center">
              <CardContent className="flex flex-col items-center gap-3">
                <span className="font-heading font-bold text-3xl text-lime">{item.step}</span>
                <h3 className="font-heading font-semibold text-xl text-chalk">{item.title}</h3>
                <p className="text-muted">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}