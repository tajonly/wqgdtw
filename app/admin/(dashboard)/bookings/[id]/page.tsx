import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { sql } from "@/lib/db";
import type { Booking } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookingStatusBadge } from "@/components/admin/booking-status-badge";
import {
  BookingStatusControl,
  InternalNotesEditor,
} from "@/components/admin/booking-actions";
import {
  directionLabel,
  formatCurrencyCAD,
  formatPickupDateTime,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminBookingDetail({ params }: PageProps) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const rows = await sql<Booking[]>`select * from bookings where id = ${id} limit 1`;
  const booking = rows[0];
  if (!booking) notFound();

  return (
    <div className="container max-w-4xl space-y-6 py-10">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin">
            <ArrowLeft className="h-4 w-4" /> All bookings
          </Link>
        </Button>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          {booking.customer_name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Ref{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
            {booking.id.slice(0, 8).toUpperCase()}
          </code>{" "}
          · Created {new Date(booking.created_at).toLocaleString()}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <Card>
          <CardContent className="space-y-5 p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Trip
            </h2>
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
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
                label="Fare"
                value={formatCurrencyCAD(booking.quoted_price_cad)}
              />
              <Detail
                label="Passengers / bags"
                value={`${booking.passengers} pax · ${booking.bags} bag${
                  booking.bags === 1 ? "" : "s"
                }`}
              />
              {booking.flight_number ? (
                <Detail label="Flight" value={booking.flight_number} />
              ) : null}
            </dl>

            {booking.notes ? (
              <div className="rounded-md border bg-muted/40 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Customer notes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm">
                  {booking.notes}
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-4 p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Customer
              </h2>
              <Detail label="Name" value={booking.customer_name} />
              <Detail
                label="Email"
                value={
                  <a
                    className="text-brand hover:underline"
                    href={`mailto:${booking.customer_email}`}
                  >
                    {booking.customer_email}
                  </a>
                }
              />
              <Detail
                label="Phone"
                value={
                  <a
                    className="text-brand hover:underline"
                    href={`tel:${booking.customer_phone}`}
                  >
                    {booking.customer_phone}
                  </a>
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-5 p-6">
              <BookingStatusControl
                bookingId={booking.id}
                currentStatus={booking.status}
              />
              <InternalNotesEditor
                bookingId={booking.id}
                initial={booking.internal_notes}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm font-medium">{value}</dd>
    </div>
  );
}
