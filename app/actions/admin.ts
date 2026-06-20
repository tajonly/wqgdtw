"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import {
  updateBookingStatusSchema,
  updateInternalNotesSchema,
} from "@/lib/validations";

export type AdminActionResult = { ok: true } | { ok: false; error: string };

export async function updateBookingStatus(
  id: string,
  status: string,
): Promise<AdminActionResult> {
  const parsed = updateBookingStatusSchema.safeParse({ id, status });
  if (!parsed.success) {
    return { ok: false, error: "Invalid input." };
  }
  try {
    await requireSession();
    await sql`update bookings set status = ${parsed.data.status} where id = ${parsed.data.id}`;
    revalidatePath("/admin");
    revalidatePath(`/admin/bookings/${parsed.data.id}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Update failed.",
    };
  }
}

export async function updateInternalNotes(
  id: string,
  internalNotes: string,
): Promise<AdminActionResult> {
  const parsed = updateInternalNotesSchema.safeParse({ id, internalNotes });
  if (!parsed.success) {
    return { ok: false, error: "Invalid input." };
  }
  try {
    await requireSession();
    await sql`
      update bookings
      set internal_notes = ${parsed.data.internalNotes || null}
      where id = ${parsed.data.id}
    `;
    revalidatePath(`/admin/bookings/${parsed.data.id}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Update failed.",
    };
  }
}
