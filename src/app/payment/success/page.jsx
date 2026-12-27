"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PrivateRoute from "@/components/PrivateRoute";

export default function PaymentSuccessPage() {
  return (
    <PrivateRoute>
      <div className="mx-auto max-w-2xl px-4 py-20">
        <Card><CardContent className="py-12 text-center">
          <p className="text-7xl">🎉</p>
          <h1 className="font-display mt-4 text-4xl font-black">Payment Successful!</h1>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Thank you for upgrading to <strong>Premium</strong>. Your plan activates as soon as
            Stripe confirms the payment to our server through a verified webhook — this usually
            takes a few seconds. If the Premium badge is not showing yet, wait a moment and refresh
            your subscription page.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/vendor/subscription"><Button size="lg" variant="gold">★ View My Subscription</Button></Link>
            <Link href="/dashboard"><Button size="lg" variant="outline">Go to Dashboard</Button></Link>
          </div>
        </CardContent></Card>
      </div>
    </PrivateRoute>
  );
}
