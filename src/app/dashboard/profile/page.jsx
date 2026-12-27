"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfilePage() {
  const { data: session } = useSession();
  const user = session?.user;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.getProfile()
      .then((d) => setProfile(d.profile || d.user || d))
      .catch(() => setProfile(user || {}))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const body = { name: form.get("name"), image: form.get("image") || undefined };
      if (user?.role === "vendor") body.businessName = form.get("businessName");
      await api.updateProfile(body);
      toast.success("Profile updated! Refresh to see it everywhere.");
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  if (loading) return <Skeleton className="h-96 max-w-2xl" />;
  const p = profile || user || {};
  const isPremium = String(p.subscriptionPlan || user?.subscriptionPlan || "").toLowerCase() === "premium";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-4xl font-black">Profile Settings</h1>
        <p className="mt-1 text-muted-foreground">Update your public profile. Role and subscription plan cannot be changed here.</p>
      </div>
      <Card><CardContent className="pt-6">
        <div className="mb-6 flex items-center gap-4">
          {(p.image || user?.image) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image || user.image} alt="" className="h-20 w-20 rounded-full object-cover" />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-black text-white">
              {(p.name || user?.name || "P")[0].toUpperCase()}
            </span>
          )}
          <div>
            <p className="font-display text-2xl font-black">{p.name || user?.name}</p>
            <p className="text-sm text-muted-foreground">{p.email || user?.email}</p>
            <div className="mt-2 flex gap-2">
              <Badge className="capitalize">{p.role || user?.role || "customer"}</Badge>
              {user?.role === "vendor" && (isPremium ? <Badge variant="premium">★ Premium</Badge> : <Badge variant="muted">Free Plan</Badge>)}
              {user?.isBlocked && <Badge variant="destructive">Blocked</Badge>}
            </div>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="name">Full Name</Label>
            <Input id="name" name="name" required defaultValue={p.name || user?.name || ""} /></div>
          <div className="space-y-1.5"><Label htmlFor="image">Profile Image URL</Label>
            <Input id="image" name="image" type="url" placeholder="https://…" defaultValue={p.image || user?.image || ""} /></div>
          {user?.role === "vendor" && (
            <div className="space-y-1.5"><Label htmlFor="businessName">Restaurant / Business Name</Label>
              <Input id="businessName" name="businessName" required defaultValue={p.businessName || user?.businessName || ""} /></div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label>Role (read-only)</Label>
              <Input value={p.role || user?.role || "customer"} disabled className="capitalize" /></div>
            <div className="space-y-1.5"><Label>Subscription Plan (read-only)</Label>
              <Input value={p.subscriptionPlan || user?.subscriptionPlan || "free"} disabled className="capitalize" /></div>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? "Saving…" : "Save Profile"}
          </Button>
        </form>
      </CardContent></Card>
    </div>
  );
}
