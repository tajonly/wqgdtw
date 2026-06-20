import Link from "next/link";
import { ArrowRight, Filter } from "lucide-react";

import { sql } from "@/lib/db";
import type { Booking } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookingStatusBadge } from "@/components/admin/booking-status-badge";
import { AdminFilters } from "@/components/admin/admin-filters";
import {
  directionLabel,
  formatCurrencyCAD,
  formatPickupDateTime,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

interface PageProps {
  searchParams: Promise<{
    status?: string;
    direction?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}

export default async function AdminDashboardPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const status = sp.status ?? "";
  const direction = sp.direction ?? "";
  const from = sp.from ?? "";
  const to = sp.to ?? "";
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const offset = (page - 1) * PAGE_SIZE;

  const fromIso = from ? new Date(from).toISOString() : null;
  const toIso = to
    ? (() => {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        return end.toISOString();
      })()
    : null;

  let bookings: Booking[] = [];
  let total = 0;
  let pending = 0;
  let upcoming = 0;
  let allTime = 0;
  let errorMessage: string | null = null;

  try {
    const rows = await sql<Booking[]>`
      select * from bookings
      where (${status}::text = '' or status::text = ${status})
        and (${direction}::text = '' or direction::text = ${direction})
        and (${fromIso}::timestamptz is null or pickup_at >= ${fromIso})
        and (${toIso}::timestamptz is null or pickup_at <= ${toIso})
      order by pickup_at asc
      limit ${PAGE_SIZE} offset ${offset}
    `;
    bookings = rows;

    const [countRow] = await sql<{ count: string }[]>`
      select count(*)::text as count from bookings
      where (${status}::text = '' or status::text = ${status})
        and (${direction}::text = '' or direction::text = ${direction})
        and (${fromIso}::timestamptz is null or pickup_at >= ${fromIso})
        and (${toIso}::timestamptz is null or pickup_at <= ${toIso})
    `;
    total = Number(countRow?.count ?? 0);

    const [pendingRow, upcomingRow, allTimeRow] = await Promise.all([
      sql<{ count: string }[]>`select count(*)::text as count from bookings where status = 'pending'`,
      sql<{ count: string }[]>`
        select count(*)::text as count from bookings
        where pickup_at >= now() and status in ('pending','confirmed')
      `,
      sql<{ count: string }[]>`select count(*)::text as count from bookings`,
    ]);
    pending = Number(pendingRow[0]?.count ?? 0);
    upcoming = Number(upcomingRow[0]?.count ?? 0);
    allTime = Number(allTimeRow[0]?.count ?? 0);
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Unknown error";
  }

  const totalPages = total ? Math.max(1, Math.ceil(total / PAGE_SIZE)) : 1;

  return (
    <div className="container space-y-8 py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Bookings</h1>
        <p className="text-sm text-muted-foreground">
          {total} matching booking{total === 1 ? "" : "s"}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Stat label="Pending" value={pending} accent />
        <Stat label="Upcoming" value={upcoming} />
        <Stat label="All time" value={allTime} />
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Filter className="h-4 w-4" /> Filters
          </div>
          <AdminFilters
            status={status}
            direction={direction}
            from={from}
            to={to}
          />
        </CardContent>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Pickup</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Trip</th>
                <th className="px-4 py-3 font-medium">Pax/Bags</th>
                <th className="px-4 py-3 font-medium">Fare</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {errorMessage && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-destructive">
                    Could not load bookings: {errorMessage}
                  </td>
                </tr>
              )}
              {!errorMessage && bookings.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No bookings match the current filters.
                  </td>
                </tr>
              )}
              {bookings.map((b) => (
                <tr
                  key={b.id}
                  className="border-b last:border-b-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-3 align-top">
                    <p className="font-medium">
                      {formatPickupDateTime(b.pickup_at)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Ref {b.id.slice(0, 8).toUpperCase()}
                    </p>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <p className="font-medium">{b.customer_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.customer_email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {b.customer_phone}
                    </p>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <Badge variant="outline" className="font-normal">
                      {directionLabel(b.direction)}
                    </Badge>
                    {b.flight_number ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Flight {b.flight_number}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 align-top text-sm">
                    {b.passengers} / {b.bags}
                  </td>
                  <td className="px-4 py-3 align-top text-sm font-medium">
                    {formatCurrencyCAD(b.quoted_price_cad)}
                  </td>
                  <td className="px-4 py-3 align-top">
                    <BookingStatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3 align-top text-right">
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/admin/bookings/${b.id}`}>
                        Open <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          query={{ status, direction, from, to }}
        />
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p
          className={
            accent
              ? "mt-1 text-2xl font-semibold text-brand"
              : "mt-1 text-2xl font-semibold"
          }
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

function Pagination({
  page,
  totalPages,
  query,
}: {
  page: number;
  totalPages: number;
  query: Record<string, string>;
}) {
  function href(target: number) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) sp.set(k, v);
    sp.set("page", String(target));
    return `/admin?${sp.toString()}`;
  }
  return (
    <div className="flex items-center justify-between text-sm text-muted-foreground">
      <p>
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        <Button
          asChild
          variant="outline"
          size="sm"
          disabled={page <= 1}
          aria-disabled={page <= 1}
        >
          <Link href={href(Math.max(1, page - 1))}>Previous</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          aria-disabled={page >= totalPages}
        >
          <Link href={href(Math.min(totalPages, page + 1))}>Next</Link>
        </Button>
      </div>
    </div>
  );
}
