import { Badge } from "@/components/ui/badge";
import type { BookingStatus } from "@/lib/types";
import { statusLabel } from "@/lib/utils";

const variant: Record<
  BookingStatus,
  "secondary" | "success" | "warning" | "destructive" | "info"
> = {
  pending: "warning",
  confirmed: "info",
  completed: "success",
  cancelled: "destructive",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge variant={variant[status]}>{statusLabel(status)}</Badge>;
}
