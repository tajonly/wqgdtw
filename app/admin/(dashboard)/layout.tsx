import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, Plane, Receipt } from "lucide-react";

import { getCurrentAdmin } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/app/actions/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-muted/20">
      <header className="border-b bg-background">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-center gap-2 font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand text-brand-foreground">
                <Plane className="h-4 w-4" />
              </span>
              Admin
            </Link>
            <nav className="hidden items-center gap-4 text-sm md:flex">
              <Link
                href="/admin"
                className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                <Receipt className="h-4 w-4" />
                Bookings
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground md:inline">
              {admin.email}
            </span>
            <form action={logoutAction}>
              <Button variant="outline" size="sm" type="submit">
                <LogOut className="h-4 w-4" /> Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
