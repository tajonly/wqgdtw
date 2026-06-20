import Link from "next/link";
import { Suspense } from "react";
import { Plane } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = { title: "Admin login" };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 text-sm font-semibold"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-brand-foreground">
            <Plane className="h-4 w-4" />
          </span>
          Windsor-DTW Rides
        </Link>
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="space-y-1 text-center">
              <h1 className="text-xl font-semibold">Admin sign in</h1>
              <p className="text-sm text-muted-foreground">
                Enter your operator credentials to access the dashboard.
              </p>
            </div>
            <Suspense>
              <LoginForm />
            </Suspense>
          </CardContent>
        </Card>
        <p className="text-center text-xs text-muted-foreground">
          Need access? Ask the owner to provision an admin account with{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[10px]">
            npm run db:create-admin
          </code>
          .
        </p>
      </div>
    </div>
  );
}
