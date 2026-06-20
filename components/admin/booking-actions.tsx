"use client";

import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import {
  updateBookingStatus,
  updateInternalNotes,
} from "@/app/actions/admin";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { BookingStatus } from "@/lib/types";

export function BookingStatusControl({
  bookingId,
  currentStatus,
}: {
  bookingId: string;
  currentStatus: BookingStatus;
}) {
  const [status, setStatus] = useState<BookingStatus>(currentStatus);
  const [isPending, startTransition] = useTransition();

  function handleChange(next: string) {
    const newStatus = next as BookingStatus;
    const prev = status;
    setStatus(newStatus);
    startTransition(async () => {
      const result = await updateBookingStatus(bookingId, newStatus);
      if (!result.ok) {
        setStatus(prev);
        toast.error(result.error);
        return;
      }
      toast.success(`Status set to ${newStatus}.`);
    });
  }

  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">
        Status
      </Label>
      <Select value={status} onValueChange={handleChange} disabled={isPending}>
        <SelectTrigger className="w-[200px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="confirmed">Confirmed</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

export function InternalNotesEditor({
  bookingId,
  initial,
}: {
  bookingId: string;
  initial: string | null;
}) {
  const [value, setValue] = useState(initial ?? "");
  const [isPending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      const result = await updateInternalNotes(bookingId, value);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Notes saved.");
    });
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="internal-notes">Internal notes (not visible to customer)</Label>
      <Textarea
        id="internal-notes"
        rows={4}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Driver assigned, special instructions, etc."
      />
      <Button
        type="button"
        size="sm"
        variant="brand"
        onClick={save}
        disabled={isPending}
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Saving…
          </>
        ) : (
          <>
            <Save className="h-4 w-4" /> Save notes
          </>
        )}
      </Button>
    </div>
  );
}
