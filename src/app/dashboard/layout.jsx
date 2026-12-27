"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { signOut, useSession } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const LINKS = {
  vendor: [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/vendor/my-items", label: "My Menu Items", icon: "🍕" },
    { href: "/dashboard/vendor/add-item", label: "Add Menu Item", icon: "➕" },
    { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: "📦" },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: "★" },
    { href: "/dashboard/profile", label: "Profile Settings", icon: "⚙️" },
  ],
  customer: [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: "📦" },
    { href: "/dashboard/customer/favorites", label: "Favorites", icon: "❤️" },
    { href: "/dashboard/profile", label: "Profile Settings", icon: "⚙️" },
  ],
  admin: [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: "👥" },
    { href: "/dashboard/admin/menu-items", label: "Manage Menu Items", icon: "🍕" },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: "💳" },
    { href: "/dashboard/profile", label: "Profile Settings", icon: "⚙️" },
  ],
};

export default function DashboardLayout({ children }) {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = user?.role || "customer";
  const pathname = usePathname();
  const router = useRouter();
  const [mobile, setMobile] = useState(false);

  // Reload-safe guard: wait for session, then enforce auth + role ownership
  // of the URL (a vendor cannot open /dashboard/admin/* by typing it).
  useEffect(() => {
    if (isPending) return;
    if (!user) { router.replace("/signin"); return; }
    const seg = pathname.split("/")[2];
    if (["vendor", "customer", "admin"].includes(seg) && seg !== role) {
      toast.error("That dashboard belongs to another role.");
      router.replace("/dashboard");
    }
  }, [isPending, user, role, pathname, router]);

  useEffect(() => setMobile(false), [pathname]);

  if (isPending || !user) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-10">
        <Skeleton className="h-10 w-72" /><Skeleton className="h-64" />
      </div>
    );
  }

  const links = LINKS[role] || LINKS.customer;
  const isPremium = String(user.subscriptionPlan || "").toLowerCase() === "premium";
  const blocked = user.isBlocked && pathname !== "/dashboard/profile";

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/" className="font-display px-2 text-2xl font-black text-orange-50">
        🍕 Pizza<span className="text-orange-400">Hub</span>
      </Link>
      <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="h-11 w-11 rounded-full object-cover" />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary font-black text-white">
            {(user.name || "P")[0].toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-bold text-orange-50">{user.name}</p>
          <p className="truncate text-xs capitalize text-orange-200/70">{role}{user.businessName ? ` · ${user.businessName}` : ""}</p>
        </div>
      </div>
      {role === "vendor" && (
        <div className="mt-3 px-1">
          {isPremium ? <Badge variant="premium">★ Premium Vendor</Badge> : <Badge variant="muted">Free Plan</Badge>}
        </div>
      )}
      <nav className="mt-6 flex-1 space-y-1">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors ${
              pathname === l.href ? "bg-primary text-white" : "text-orange-100/85 hover:bg-white/10"
            }`}
          >
            <span>{l.icon}</span> {l.label}
          </Link>
        ))}
      </nav>
      <Button
        variant="outline"
        className="mt-6 border-white/20 bg-transparent text-orange-50 hover:bg-white/10"
        onClick={async () => { await signOut(); toast.success("Logged out."); router.push("/"); router.refresh(); }}
      >
        Logout
      </Button>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-[1400px] items-stretch">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 bg-[#2b0f08] p-5 lg:block">
        {sidebar}
      </aside>
      <div className="min-w-0 flex-1">
        <div className="sticky top-16 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setMobile((v) => !v)}>☰ Menu</Button>
            <p className="font-display text-lg font-black capitalize">{role} Dashboard</p>
          </div>
          <p className="truncate text-sm font-semibold text-muted-foreground">
            {user.name} · <span className="capitalize">{role}</span>
            {role === "vendor" && (isPremium ? " · ★ Premium" : " · Free")}
          </p>
        </div>
        {mobile && <div className="bg-[#2b0f08] p-5 lg:hidden">{sidebar}</div>}
        <div className="px-4 py-8 sm:px-6">
          {blocked ? (
            <div className="mx-auto max-w-2xl rounded-3xl border border-red-300 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/50">
              <p className="text-6xl">⛔</p>
              <h1 className="font-display mt-3 text-3xl font-black text-red-800 dark:text-red-200">Account Blocked</h1>
              <p className="mt-2 text-red-700 dark:text-red-300">
                An admin has blocked your account, so protected PizzaHub features are unavailable.
                You can still update your profile settings, or contact support for help.
              </p>
              <Link href="/dashboard/profile"><Button className="mt-5" variant="destructive">Profile Settings</Button></Link>
            </div>
          ) : children}
        </div>
      </div>
    </div>
  );
}
