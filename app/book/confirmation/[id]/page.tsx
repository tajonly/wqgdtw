import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";

import { sql } from "@/lib/db";
import type { Booking } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import {
  directionLabel,
  formatCurrencyCAD,
  formatPickupDateTime,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ConfirmationPage({ params }: PageProps) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const rows = await sql<Booking[]>`select * from bookings where id = ${id} limit 1`;
  const booking = rows[0];

  if (!booking) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="container max-w-3xl py-16">
          <Card className="border-border/80">
            <CardContent className="space-y-8 p-8 md:p-10">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold md:text-3xl">
                    You're booked!
                  </h1>
                  <p className="mt-1 text-muted-foreground">
                    Reference{" "}
                    <code className="rounded bg-muted px-1.5 py-0.5 text-sm font-medium text-foreground">
                      {booking.id.slice(0, 8).toUpperCase()}
                    </code>{" "}
                    · We sent a confirmation to{" "}
                    <span className="font-medium text-foreground">
                      {booking.customer_email}
                    </span>
                    .
                  </p>
                </div>
              </div>

              <dl className="grid gap-y-4 gap-x-6 sm:grid-cols-2">
                <Detail
                  label="Direction"
                  value={directionLabel(booking.direction)}
                />
                <Detail
                  label="Pickup"
                  value={formatPickupDateTime(booking.pickup_at)}
                />
                <Detail label="From" value={booking.pickup_address} />
                <Detail label="To" value={booking.dropoff_address} />
                <Detail
                  label="Passengers / bags"
                  value={`${booking.passengers} pax · ${booking.bags} bag${
                    booking.bags === 1 ? "" : "s"
                  }`}
                />
                {booking.flight_number ? (
                  <Detail label="Flight" value={booking.flight_number} />
                ) : null}
                <Detail
                  label="Flat fare"
                  value={formatCurrencyCAD(booking.quoted_price_cad)}
                />
              </dl>

              {booking.notes ? (
                <div className="rounded-md border bg-muted/40 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Your notes
                  </p>
                  <p className="mt-1 text-sm">{booking.notes}</p>
                </div>
              ) : null}

              <div className="flex items-start gap-3 rounded-md border border-brand/30 bg-brand/5 p-4">
                <Mail className="mt-0.5 h-5 w-5 text-brand" />
                <div className="text-sm">
                  <p className="font-medium">What happens next?</p>
                  <p className="text-muted-foreground">
                    Our dispatcher will reach out before pickup with your
                    driver's name, vehicle, and contact number. Need to change
                    something? Just reply to your confirmation email.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild variant="brand">
                  <Link href="/book">
                    Book another ride <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/">Back to home</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="border-b border-border/60 pb-3 last:border-b-0 sm:border-b-0 sm:pb-0">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium">{value}</dd>
    </div>
  );
}
