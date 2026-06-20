"use server";

import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { createBookingSchema, type CreateBookingInput } from "@/lib/validations";
import { sendBookingEmails } from "@/lib/email";
import { computeFare } from "@/lib/pricing";
import type { Booking } from "@/lib/types";

export type CreateBookingResult =
  | { ok: true; bookingId: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createBooking(
  input: CreateBookingInput,
): Promise<CreateBookingResult> {
  const parsed = createBookingSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "_root";
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return {
      ok: false,
      error: "Some fields need attention.",
      fieldErrors,
    };
  }

  const data = parsed.data;
  const fare = computeFare(data.passengers, data.bags);

  try {
    const rows = await sql<Booking[]>`
      insert into bookings (
        direction, pickup_address, dropoff_address, pickup_at,
        quoted_price_cad, passengers, bags, flight_number, notes,
        customer_name, customer_email, customer_phone
      ) values (
        ${data.direction}, ${data.pickupAddress}, ${data.dropoffAddress},
        ${new Date(data.pickupAt).toISOString()},
        ${fare.amountCad}, ${data.passengers}, ${data.bags},
        ${data.flightNumber ?? null}, ${data.notes ?? null},
        ${data.customerName}, ${data.customerEmail}, ${data.customerPhone}
      )
      returning *
    `;
    const inserted = rows[0];
    if (!inserted) {
      return {
        ok: false,
        error: "Sorry, we could not save your booking. Please try again.",
      };
    }

    try {
      await sendBookingEmails({ booking: inserted });
    } catch (err) {
      console.error("[createBooking] email send failed", err);
    }

    return { ok: true, bookingId: inserted.id };
  } catch (err) {
    console.error("[createBooking] insert failed", err);
    const message = err instanceof Error ? err.message : "unknown error";
    return {
      ok: false,
      error: `Could not save booking: ${message}`,
    };
  }
}

export async function createBookingAndRedirect(input: CreateBookingInput) {
  const result = await createBooking(input);
  if (result.ok) {
    redirect(`/book/confirmation/${result.bookingId}`);
  }
  return result;
}
