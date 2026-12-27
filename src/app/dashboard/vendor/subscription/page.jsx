"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";

export default function SubscriptionPage() {
  const { data: session } = useSession();
  const user = session?.user;
  const isPremium = String(user?.subscriptionPlan || "").toLowerCase() === "premium";
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const upgrade = async () => {
    setBusy(true);
    try {
      const data = await api.subscriptionCheckout();
      const url = data.url || data.checkoutUrl || data.sessionUrl;
      if (!url) throw new Error("Checkout URL was not returned by the server.");
      toast.success("Redirecting to Stripe Checkout…");
      window.location.href = url;
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  };

  const cancel = async () => {
    setBusy(true);
    try {
      await api.subscriptionCancel();
      toast.success("Subscription cancellation requested. Your plan updates after Stripe confirms it.");
      setConfirmCancel(false);
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  const plans = [
    {
      name: "Free", price: "$0", current: !isPremium,
      features: ["Max 3 active menu items", "Basic vendor dashboard", "Order management (accept / reject)"],
    },
    {
      name: "Premium", price: "Paid via Stripe", current: isPremium, premium: true,
      features: ["Unlimited active menu items", "★ Premium vendor badge", "Featured placement on the homepage", "All Free features"],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-black">Subscription</h1>
        <p className="mt-1 text-muted-foreground">
          Current plan: {isPremium ? <Badge variant="premium">★ Premium</Badge> : <Badge variant="muted">Free</Badge>}
          {user?.subscriptionExpiresAt && ` · renews/expires ${new Date(user.subscriptionExpiresAt).toLocaleDateString("en-GB")}`}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {plans.map((plan) => (
          <Card key={plan.name} className={plan.premium ? "border-amber-400 bg-gradient-to-b from-amber-50 to-card dark:from-amber-950/40" : ""}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-3xl font-black">{plan.premium ? "★ " : ""}{plan.name}</h2>
                {plan.current && <Badge variant={plan.premium ? "premium" : "default"}>Current Plan</Badge>}
              </div>
              <p className="mt-1 font-bold text-muted-foreground">{plan.price}</p>
              <ul className="mt-4 space-y-2">
                {plan.features.map((f) => <li key={f} className="flex gap-2"><span className="text-green-600">✓</span>{f}</li>)}
              </ul>
              {plan.premium && !isPremium && (
                <Button variant="gold" size="lg" className="mt-6 w-full" onClick={upgrade} disabled={busy}>
                  {busy ? "Opening Stripe Checkout…" : "Upgrade to Premium"}
                </Button>
              )}
              {plan.premium && isPremium && (
                <Button variant="outline" size="lg" className="mt-6 w-full" onClick={() => setConfirmCancel(true)} disabled={busy}>
                  Cancel Subscription
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card><CardContent className="pt-5 text-sm text-muted-foreground">
        <strong className="text-foreground">How activation works:</strong> Premium is activated
        only after Stripe sends a verified webhook confirming your payment — not merely by
        returning to the success page. It usually takes a few seconds after checkout.
        Test card: <code className="rounded bg-muted px-1.5 py-0.5 font-bold">4242 4242 4242 4242</code> with any future date and CVC.
      </CardContent></Card>

      <Dialog open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Cancel Premium?" description="Your vendor badge, featured placement and unlimited items will end when Stripe confirms the cancellation.">
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmCancel(false)}>Keep Premium</Button>
          <Button variant="destructive" onClick={cancel} disabled={busy}>{busy ? "Cancelling…" : "Yes, Cancel"}</Button>
        </div>
      </Dialog>
    </div>
  );
}
