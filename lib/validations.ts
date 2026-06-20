import { z } from "zod";

export const directionSchema = z.enum(["to_airport", "from_airport"]);
export const bookingStatusSchema = z.enum([
  "pending",
  "confirmed",
  "completed",
  "cancelled",
]);

const phoneRegex = /^[+()\-\s\d]{7,20}$/;

export const createBookingSchema = z
  .object({
    direction: directionSchema,
    pickupAddress: z
      .string()
      .min(4, "Please enter a full pickup address.")
      .max(300),
    dropoffAddress: z
      .string()
      .min(3, "Please enter a drop-off address.")
      .max(300),
    pickupAt: z
      .string()
      .min(1, "Please pick a date and time.")
      .refine((val) => !Number.isNaN(Date.parse(val)), {
        message: "Invalid date / time.",
      })
      .refine((val) => new Date(val).getTime() > Date.now() + 30 * 60 * 1000, {
        message: "Pickup must be at least 30 minutes from now.",
      }),
    passengers: z.coerce.number().int().min(1).max(8),
    bags: z.coerce.number().int().min(0).max(12),
    flightNumber: z
      .string()
      .trim()
      .max(20)
      .optional()
      .or(z.literal("").transform(() => undefined)),
    notes: z
      .string()
      .trim()
      .max(1000)
      .optional()
      .or(z.literal("").transform(() => undefined)),
    customerName: z.string().trim().min(2, "Name is required.").max(120),
    customerEmail: z.string().trim().toLowerCase().email("Enter a valid email."),
    customerPhone: z
      .string()
      .trim()
      .regex(phoneRegex, "Enter a valid phone number."),
  })
  .refine(
    (v) =>
      v.direction !== "to_airport" ||
      /detroit|dtw|metropolitan/i.test(v.dropoffAddress),
    {
      message:
        "Drop-off for airport trips should reference Detroit (DTW). e.g. 'DTW - Detroit Metropolitan Airport, McNamara Terminal'.",
      path: ["dropoffAddress"],
    },
  )
  .refine(
    (v) =>
      v.direction !== "from_airport" ||
      /detroit|dtw|metropolitan/i.test(v.pickupAddress),
    {
      message:
        "Pickup for airport pickups should reference Detroit (DTW). e.g. 'DTW - McNamara Terminal'.",
      path: ["pickupAddress"],
    },
  );

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const updateBookingStatusSchema = z.object({
  id: z.string().uuid(),
  status: bookingStatusSchema,
});

export const updateInternalNotesSchema = z.object({
  id: z.string().uuid(),
  internalNotes: z.string().max(2000).optional().or(z.literal("")),
});
