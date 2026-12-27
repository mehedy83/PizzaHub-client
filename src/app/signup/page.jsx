"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient, signIn, signUp } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import AuthShell, { GoogleButton } from "@/components/AuthShell";

export default function SignUpPage() {
  const router = useRouter();
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);

  const google = async () => {
    setLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/dashboard`,
    });
    if (error) { toast.error(error.message || "Google sign up failed."); setLoading(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") || "");
    if (password.length < 6) return toast.error("Password must be at least 6 characters.");
    if (!/[A-Z]/.test(password)) return toast.error("Password needs at least one uppercase letter.");
    if (!/[a-z]/.test(password)) return toast.error("Password needs at least one lowercase letter.");
    if (role === "vendor" && !String(form.get("businessName") || "").trim()) {
      return toast.error("Please enter your restaurant / business name.");
    }
    setLoading(true);
    const { error } = await signUp.email({
      name: form.get("name"),
      email: form.get("email"),
      password,
      image: form.get("image") || undefined,
      role,
      businessName: role === "vendor" ? form.get("businessName") : undefined,
    });
    if (error) {
      toast.error(error.message || "Sign up failed. Please try again.");
      setLoading(false);
      return;
    }
    const { data } = await authClient.getSession();
    toast.success("Account created — welcome to PizzaHub! 🍕");
    router.push(data?.user ? "/dashboard" : "/signin");
    router.refresh();
  };

  return (
    <AuthShell title="Create Account" subtitle="Join as a customer to order, or as a vendor to sell your pizzas.">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" name="name" required placeholder="Your full name" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@example.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="image">Profile Image URL <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id="image" name="image" type="url" placeholder="https://…" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="role">Account Role</Label>
          <Select id="role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="customer">Customer</option>
            <option value="vendor">Vendor (Restaurant Owner)</option>
          </Select>
        </div>
        {role === "vendor" && (
          <div className="space-y-1.5">
            <Label htmlFor="businessName">Restaurant / Business Name</Label>
            <Input id="businessName" name="businessName" required placeholder="e.g. Slice House" />
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required placeholder="Min. 6 chars, 1 uppercase, 1 lowercase" />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Creating account…" : "Sign Up"}
        </Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton onClick={google} loading={loading} />
      <p className="mt-3 text-center text-xs text-muted-foreground">Google sign-up creates a customer account.</p>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Already have an account? <Link href="/signin" className="font-bold text-primary hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
