"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PrivateRoute from "@/components/PrivateRoute";

export default function PaymentCancelPage() {
  return (
    <PrivateRoute>
      <div className="mx-auto max-w-2xl px-4 py-20">
        <Card><CardContent className="py-12 text-center">
          <p className="text-7xl">🍕</p>
          <h1 className="font-display mt-4 text-4xl font-black">Payment Cancelled</h1>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            No worries — you were not charged, and your current plan is unchanged.
            You can upgrade to Premium any time to unlock unlimited menu items,
            the Premium badge and featured homepage placement.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/vendor/subscription"><Button size="lg">Try Upgrading Again</Button></Link>
            <Link href="/dashboard"><Button size="lg" variant="outline">Go to Dashboard</Button></Link>
          </div>
        </CardContent></Card>
      </div>
    </PrivateRoute>
  );
}
