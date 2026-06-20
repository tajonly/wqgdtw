import type { Metadata } from "next";
import { BookingForm } from "@/components/booking-form";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

export const metadata: Metadata = {
  title: "Book a ride",
  description: "Reserve your Windsor ↔ DTW transfer in under a minute.",
};

export default function BookPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="container py-12 md:py-16">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Book your Windsor ↔ DTW ride
            </h1>
            <p className="mt-3 text-muted-foreground">
              Tell us the trip details and we'll confirm by email. No payment
              required to reserve.
            </p>
          </div>
          <BookingForm />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
