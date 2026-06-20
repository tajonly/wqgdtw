"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Loader2,
  MapPin,
  Plane,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { cn, directionLabel, formatCurrencyCAD } from "@/lib/utils";
import {
  createBookingSchema,
  type CreateBookingInput,
} from "@/lib/validations";
import { createBooking } from "@/app/actions/bookings";
import {
  STANDARD_MAX_BAGS,
  STANDARD_MAX_PASSENGERS,
  computeFare,
} from "@/lib/pricing";
import type { Direction } from "@/lib/types";

const STEPS = ["Trip", "Contact", "Review"] as const;
type Step = (typeof STEPS)[number];

function buildDefaultPickupAt(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function BookingForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("Trip");
  const [isPending, startTransition] = useTransition();

  const form = useForm<CreateBookingInput>({
    resolver: zodResolver(createBookingSchema),
    mode: "onTouched",
    defaultValues: {
      direction: "to_airport",
      pickupAddress: "",
      dropoffAddress: "DTW - Detroit Metropolitan Airport",
      pickupAt: buildDefaultPickupAt(),
      passengers: 1,
      bags: 1,
      flightNumber: "",
      notes: "",
      customerName: "",
      customerEmail: "",
      customerPhone: "",
    },
  });

  const direction = form.watch("direction");
  const passengers = Number(form.watch("passengers")) || 0;
  const bags = Number(form.watch("bags")) || 0;

  const fare = useMemo(
    () => computeFare(passengers, bags),
    [passengers, bags],
  );

  function setDirection(next: Direction) {
    form.setValue("direction", next, { shouldValidate: false });
    if (next === "to_airport") {
      form.setValue("dropoffAddress", "DTW - Detroit Metropolitan Airport", {
        shouldValidate: false,
      });
    } else {
      form.setValue("pickupAddress", "DTW - Detroit Metropolitan Airport", {
        shouldValidate: false,
      });
    }
  }

  async function goNext() {
    const fields: (keyof CreateBookingInput)[] =
      step === "Trip"
        ? [
            "direction",
            "pickupAddress",
            "dropoffAddress",
            "pickupAt",
            "passengers",
            "bags",
          ]
        : ["customerName", "customerEmail", "customerPhone"];

    const valid = await form.trigger(fields);
    if (!valid) return;
    setStep(step === "Trip" ? "Contact" : "Review");
  }

  function goBack() {
    setStep(step === "Review" ? "Contact" : "Trip");
  }

  function onSubmit(values: CreateBookingInput) {
    startTransition(async () => {
      const result = await createBooking(values);
      if (!result.ok) {
        toast.error(result.error);
        if (result.fieldErrors) {
          for (const [key, messages] of Object.entries(result.fieldErrors)) {
            form.setError(key as keyof CreateBookingInput, {
              message: messages[0],
            });
          }
        }
        return;
      }
      toast.success("Booking received! Check your inbox.");
      router.push(`/book/confirmation/${result.bookingId}`);
    });
  }

  const fieldError = (key: keyof CreateBookingInput) =>
    form.formState.errors[key]?.message as string | undefined;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="grid gap-8 lg:grid-cols-[1fr_360px]"
    >
      <div className="space-y-8">
        <Stepper current={step} />

        {step === "Trip" && (
          <Card className="border-border/80">
            <CardContent className="space-y-6 p-6">
              <div>
                <Label>Direction</Label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: "to_airport", label: "Windsor → DTW" },
                      { value: "from_airport", label: "DTW → Windsor" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDirection(opt.value)}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-md border px-4 py-3 text-sm font-medium transition-colors",
                        direction === opt.value
                          ? "border-brand bg-brand/5 text-foreground"
                          : "border-input bg-background text-muted-foreground hover:border-foreground/30",
                      )}
                    >
                      {opt.value === "to_airport" ? (
                        <Plane className="h-4 w-4" />
                      ) : (
                        <MapPin className="h-4 w-4" />
                      )}
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="pickupAddress">Pickup address</Label>
                  <Input
                    id="pickupAddress"
                    placeholder={
                      direction === "to_airport"
                        ? "123 Riverside Dr W, Windsor"
                        : "DTW - McNamara Terminal"
                    }
                    {...form.register("pickupAddress")}
                  />
                  <FieldError msg={fieldError("pickupAddress")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dropoffAddress">Drop-off address</Label>
                  <Input
                    id="dropoffAddress"
                    placeholder={
                      direction === "to_airport"
                        ? "DTW - McNamara Terminal"
                        : "456 Wyandotte St E, Windsor"
                    }
                    {...form.register("dropoffAddress")}
                  />
                  <FieldError msg={fieldError("dropoffAddress")} />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="pickupAt">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-4 w-4" /> Pickup date & time
                    </span>
                  </Label>
                  <Input
                    id="pickupAt"
                    type="datetime-local"
                    {...form.register("pickupAt")}
                  />
                  <FieldError msg={fieldError("pickupAt")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="passengers">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-4 w-4" /> Passengers
                    </span>
                  </Label>
                  <Input
                    id="passengers"
                    type="number"
                    min={1}
                    max={8}
                    {...form.register("passengers")}
                  />
                  <FieldError msg={fieldError("passengers")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bags">
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-4 w-4" /> Bags
                    </span>
                  </Label>
                  <Input
                    id="bags"
                    type="number"
                    min={0}
                    max={12}
                    {...form.register("bags")}
                  />
                  <FieldError msg={fieldError("bags")} />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="flightNumber">
                    Flight number{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="flightNumber"
                    placeholder="DL1234"
                    {...form.register("flightNumber")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">
                    Notes{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="notes"
                    placeholder="Car seat, extra-large bag, etc."
                    {...form.register("notes")}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {step === "Contact" && (
          <Card className="border-border/80">
            <CardContent className="space-y-6 p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="customerName">Full name</Label>
                  <Input
                    id="customerName"
                    placeholder="Jane Doe"
                    {...form.register("customerName")}
                  />
                  <FieldError msg={fieldError("customerName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerEmail">Email</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    placeholder="jane@example.com"
                    {...form.register("customerEmail")}
                  />
                  <FieldError msg={fieldError("customerEmail")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone</Label>
                  <Input
                    id="customerPhone"
                    type="tel"
                    placeholder="+1 (519) 555-0123"
                    {...form.register("customerPhone")}
                  />
                  <FieldError msg={fieldError("customerPhone")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes2">
                  Anything else we should know?{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Textarea
                  id="notes2"
                  rows={3}
                  placeholder="Anniversary trip, please be quiet during ride, etc."
                  {...form.register("notes")}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {step === "Review" && (
          <Card className="border-border/80">
            <CardContent className="space-y-6 p-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-1 h-5 w-5 text-brand" />
                <div>
                  <p className="font-medium">Review your booking</p>
                  <p className="text-sm text-muted-foreground">
                    You'll get an email confirmation immediately after
                    submitting.
                  </p>
                </div>
              </div>
              <ReviewRows form={form.getValues()} fare={fare.amountCad} />
            </CardContent>
          </Card>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={goBack}
            disabled={step === "Trip"}
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>

          {step !== "Review" ? (
            <Button type="button" variant="brand" onClick={goNext}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" variant="brand" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                </>
              ) : (
                <>Confirm booking</>
              )}
            </Button>
          )}
        </div>
      </div>

      <FareSummary
        direction={direction}
        passengers={passengers}
        bags={bags}
        fareCad={fare.amountCad}
        fareTier={fare.tier}
      />
    </form>
  );
}

function Stepper({ current }: { current: Step }) {
  const index = STEPS.indexOf(current);
  return (
    <ol className="flex items-center gap-2 text-xs font-medium">
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full border text-xs",
              i <= index
                ? "border-brand bg-brand text-brand-foreground"
                : "border-border bg-muted text-muted-foreground",
            )}
          >
            {i + 1}
          </span>
          <span
            className={cn(
              i <= index ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {s}
          </span>
          {i < STEPS.length - 1 && (
            <span className="mx-2 h-px w-8 bg-border" />
          )}
        </li>
      ))}
    </ol>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-xs text-destructive">{msg}</p>;
}

function ReviewRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border/60 pb-3 last:border-b-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="w-40 shrink-0 text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  );
}

function ReviewRows({
  form,
  fare,
}: {
  form: CreateBookingInput;
  fare: number;
}) {
  return (
    <dl className="space-y-3">
      <ReviewRow label="Direction" value={directionLabel(form.direction)} />
      <ReviewRow
        label="Pickup"
        value={
          <>
            {form.pickupAddress}
            <div className="text-xs text-muted-foreground">
              {new Date(form.pickupAt).toLocaleString()}
            </div>
          </>
        }
      />
      <ReviewRow label="Drop-off" value={form.dropoffAddress} />
      <ReviewRow
        label="Passengers / bags"
        value={`${form.passengers} pax · ${form.bags} bag${form.bags === 1 ? "" : "s"}`}
      />
      {form.flightNumber ? (
        <ReviewRow label="Flight" value={form.flightNumber} />
      ) : null}
      {form.notes ? <ReviewRow label="Notes" value={form.notes} /> : null}
      <ReviewRow label="Customer" value={form.customerName} />
      <ReviewRow
        label="Contact"
        value={
          <>
            {form.customerEmail}
            <div className="text-xs text-muted-foreground">
              {form.customerPhone}
            </div>
          </>
        }
      />
      <ReviewRow label="Flat fare" value={formatCurrencyCAD(fare)} />
    </dl>
  );
}

function FareSummary({
  direction,
  passengers,
  bags,
  fareCad,
  fareTier,
}: {
  direction: Direction;
  passengers: number;
  bags: number;
  fareCad: number;
  fareTier: "standard" | "large";
}) {
  return (
    <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
      <Card className="border-border/80">
        <CardContent className="space-y-4 p-6">
          <p className="text-sm font-medium text-muted-foreground">
            Trip summary
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Plane className="h-4 w-4 text-brand" />
              <span>{directionLabel(direction)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-brand" />
              <span>
                {passengers} pax · {bags} bag
                {bags === 1 ? "" : "s"}
              </span>
            </div>
          </div>
          <div className="rounded-lg border bg-muted/40 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Flat fare
            </p>
            <p className="mt-1 text-2xl font-semibold">
              {formatCurrencyCAD(fareCad)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {fareTier === "standard" ? (
                <>
                  Up to {STANDARD_MAX_PASSENGERS} passengers + {STANDARD_MAX_BAGS}{" "}
                  big bags. Tolls, taxes, meet-&-greet included.
                </>
              ) : (
                <>
                  Larger group rate ({passengers > STANDARD_MAX_PASSENGERS ? "5+ passengers" : `${STANDARD_MAX_BAGS + 1}+ bags`}). Tolls, taxes, meet-&-greet included.
                </>
              )}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            No payment required to reserve — fare is collected by the driver.
          </p>
        </CardContent>
      </Card>
    </aside>
  );
}
