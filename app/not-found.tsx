import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-sm font-medium text-brand">404</p>
      <h1 className="text-3xl font-semibold">We couldn't find that page.</h1>
      <p className="max-w-md text-muted-foreground">
        It may have moved or been removed. Head back home and we'll get you
        booked.
      </p>
      <Button asChild variant="brand">
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
