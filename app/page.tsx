import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
  CarFront,
  Check,
  MapPin,
  PhoneCall,
  Plane,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import {
  LARGE_FARE_CAD,
  STANDARD_FARE_CAD,
  STANDARD_MAX_BAGS,
  STANDARD_MAX_PASSENGERS,
} from "@/lib/pricing";
import { formatCurrencyCAD } from "@/lib/utils";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 hero-grid" aria-hidden="true" />
          <div className="container relative grid gap-12 py-20 md:grid-cols-2 md:py-28">
            <div className="flex flex-col items-start gap-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-brand" />
                Flat-rate fares · No surge pricing
              </span>
              <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
                Windsor to Detroit Airport,{" "}
                <span className="text-brand">on time, every time.</span>
              </h1>
              <p className="max-w-xl text-pretty text-lg text-muted-foreground">
                Door-to-door transfers between Windsor, Essex County and Detroit
                Metropolitan Airport (DTW). Professional drivers, clean
                vehicles, and a price you can see before you book.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="xl" variant="brand">
                  <Link href="/book">
                    Book your ride <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="xl" variant="outline">
                  <Link href="#how-it-works">See how it works</Link>
                </Button>
              </div>
              <ul className="mt-2 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                {[
                  "Tunnel & bridge crossings handled",
                  "Meet & greet at DTW arrivals",
                  "Flight tracking included",
                  "24/7 dispatch",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-brand" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <Card className="relative overflow-hidden border-border/80 shadow-xl">
                <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-brand/15 to-transparent" />
                <CardContent className="relative space-y-6 p-8">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">
                      Sample trip
                    </span>
                    <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">
                      Flat fare
                    </span>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-brand">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Pickup</p>
                        <p className="font-medium">Windsor — Walkerville</p>
                      </div>
                    </div>
                    <div className="ml-4 border-l-2 border-dashed border-border pl-7 text-xs text-muted-foreground">
                      ~45 min · via Detroit-Windsor Tunnel
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-brand">
                        <Plane className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Drop-off
                        </p>
                        <p className="font-medium">
                          DTW · McNamara Terminal (DL)
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border bg-muted/50 p-4">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        Fare
                      </p>
                      <p className="text-2xl font-semibold">
                        {formatCurrencyCAD(STANDARD_FARE_CAD)}{" "}
                        <span className="text-base font-normal text-muted-foreground">
                          CAD
                        </span>
                      </p>
                    </div>
                    <Button asChild variant="brand">
                      <Link href="/book">
                        Book this trip <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-t bg-muted/20">
          <div className="container py-20">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Booking takes about 60 seconds
              </h2>
              <p className="mt-3 text-muted-foreground">
                Tell us where and when. We confirm by email and meet you on
                time.
              </p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: CalendarCheck,
                  title: "1. Tell us your trip",
                  body: "Pick the direction, date, time, and your party size. Flat-rate fare shown up front.",
                },
                {
                  icon: PhoneCall,
                  title: "2. We confirm",
                  body: "You and our dispatcher get an email. We reach out with driver details before pickup.",
                },
                {
                  icon: CarFront,
                  title: "3. Door-to-door",
                  body: "Your driver meets you at the door (or DTW arrivals). Smooth ride, no surprises.",
                },
              ].map(({ icon: Icon, title, body }) => (
                <Card key={title} className="border-border/80">
                  <CardContent className="space-y-3 p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="text-sm text-muted-foreground">{body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t">
          <div className="container py-20">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Simple, flat-rate pricing
              </h2>
              <p className="mt-3 text-muted-foreground">
                One door-to-door price between Windsor / Essex County and DTW,
                in either direction. Tolls, taxes, and meet-&-greet always
                included.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-3xl gap-6 md:grid-cols-2">
              <Card className="border-border/80">
                <CardContent className="space-y-4 p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Standard</h3>
                    <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">
                      Most trips
                    </span>
                  </div>
                  <p className="text-4xl font-semibold">
                    {formatCurrencyCAD(STANDARD_FARE_CAD)}
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-brand" />
                      Up to {STANDARD_MAX_PASSENGERS} passengers
                    </li>
                    <li className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-brand" />
                      Up to {STANDARD_MAX_BAGS} large bags
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand" />
                      Tolls + taxes included
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand" />
                      Door-to-door, either direction
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-border/80">
                <CardContent className="space-y-4 p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Large group</h3>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
                      5+ pax or extra bags
                    </span>
                  </div>
                  <p className="text-4xl font-semibold">
                    {formatCurrencyCAD(LARGE_FARE_CAD)}
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-brand" />
                      {STANDARD_MAX_PASSENGERS + 1}–8 passengers
                    </li>
                    <li className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-brand" />
                      More than {STANDARD_MAX_BAGS} large bags
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand" />
                      Larger vehicle dispatched
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand" />
                      Same flat-rate, no surprises
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            <p className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 text-center text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-brand" />
              Booking is a request — no payment is collected until your driver
              meets you.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t bg-muted/20">
          <div className="container py-20">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Frequently asked questions
              </h2>
            </div>
            <div className="mx-auto mt-10 grid max-w-3xl gap-4">
              {[
                {
                  q: "Do you handle the border crossing?",
                  a: "Yes. Our drivers cross via the Detroit-Windsor Tunnel or the Ambassador Bridge based on conditions. Please have valid travel documents (passport / NEXUS / EDL) ready.",
                },
                {
                  q: "How early should I book?",
                  a: "We accept bookings up to 30 minutes in advance, but 12+ hours is recommended — especially for early morning departures.",
                },
                {
                  q: "What if my flight is delayed?",
                  a: "We track DTW arrivals automatically. If you share your flight number when booking, we adjust pickup time so you're not waiting alone.",
                },
                {
                  q: "How do I pay?",
                  a: "After you submit a booking we confirm by email. Payment is collected directly with the driver (cash or card) unless arranged otherwise.",
                },
                {
                  q: `Why is my fare ${formatCurrencyCAD(LARGE_FARE_CAD)} instead of ${formatCurrencyCAD(STANDARD_FARE_CAD)}?`,
                  a: `Larger groups (5+ passengers) or trips with more than ${STANDARD_MAX_BAGS} large bags need a bigger vehicle, so the flat rate steps up. The exact fare is always shown before you confirm.`,
                },
                {
                  q: "Bigger group or extra bags?",
                  a: "Up to 8 passengers and 12 bags can be booked through the form. For larger groups, reply to your confirmation email and we'll arrange a van.",
                },
              ].map((item) => (
                <Card key={item.q} className="border-border/80">
                  <CardContent className="p-6">
                    <p className="font-medium">{item.q}</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {item.a}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t">
          <div className="container py-16 text-center">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Ready when you are.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Book your Windsor ↔ DTW transfer in under a minute. Confirmation
              hits your inbox right away.
            </p>
            <Button asChild size="xl" variant="brand" className="mt-6">
              <Link href="/book">
                Book a ride <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
