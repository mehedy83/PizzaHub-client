"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient, signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell, { GoogleButton } from "@/components/AuthShell";

export default function SignInPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const google = async () => {
    setLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/dashboard`,
    });
    if (error) { toast.error(error.message || "Google sign in failed."); setLoading(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    const { error } = await signIn.email({
      email: form.get("email"),
      password: form.get("password"),
    });
    if (error) {
      toast.error(error.message || "Sign in failed. Check your email and password.");
      setLoading(false);
      return;
    }
    const { data } = await authClient.getSession();
    toast.success(`Welcome back${data?.user?.name ? `, ${data.user.name}` : ""}!`);
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <AuthShell title="Welcome Back" subtitle="Sign in to order pizza, manage your shop, or run the platform.">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@example.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required placeholder="Your password" />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Signing in…" : "Sign In"}
        </Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton onClick={google} loading={loading} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to PizzaHub? <Link href="/signup" className="font-bold text-primary hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
