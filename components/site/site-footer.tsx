import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="container flex flex-col items-start justify-between gap-4 py-10 text-sm text-muted-foreground md:flex-row md:items-center">
        <div>
          <p className="font-medium text-foreground">Windsor-DTW Airport Rides</p>
          <p className="mt-1">
            Door-to-door transfers between Windsor / Essex County and DTW.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/#how-it-works" className="hover:text-foreground">
            How it works
          </Link>
          <Link href="/#pricing" className="hover:text-foreground">
            Pricing
          </Link>
          <Link href="/#faq" className="hover:text-foreground">
            FAQ
          </Link>
          <Link href="/book" className="hover:text-foreground">
            Book
          </Link>
        </div>
        <p className="text-xs">
          &copy; {new Date().getFullYear()} Windsor-DTW Rides
        </p>
      </div>
    </footer>
  );
}
