"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { pick, pickStats } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, StatCards } from "@/components/Stats";

const CONFIG = {
  vendor: {
    title: "Vendor Overview",
    fetch: () => api.getVendorOverview(),
    stats: (s, user) => [
      { icon: "🍕", label: "Total Menu Items", value: pick(s, ["totalMenuItems", "totalItems", "menuItems", "total"]) },
      { icon: "✅", label: "Active Menu Items", value: pick(s, ["activeMenuItems", "activeItems", "active"]) },
      { icon: "⏳", label: "Pending Orders", value: pick(s, ["pendingOrders", "pending"]) },
      { icon: "📦", label: "Accepted Orders", value: pick(s, ["acceptedOrders", "accepted"]) },
      { icon: "★", label: "Subscription Plan", value: pick(s, ["subscriptionPlan", "plan"], user?.subscriptionPlan || "free") },
    ],
    chart: (s) => [
      { label: "Menu Items", value: pick(s, ["totalMenuItems", "totalItems", "menuItems", "total"]) },
      { label: "Active", value: pick(s, ["activeMenuItems", "activeItems", "active"]) },
      { label: "Pending", value: pick(s, ["pendingOrders", "pending"]) },
      { label: "Accepted", value: pick(s, ["acceptedOrders", "accepted"]) },
    ],
    cta: { href: "/dashboard/vendor/add-item", label: "➕ Add Menu Item" },
  },
  customer: {
    title: "Customer Overview",
    fetch: () => api.getCustomerOverview(),
    stats: (s) => [
      { icon: "📦", label: "Total Orders", value: pick(s, ["totalOrders", "total"]) },
      { icon: "⏳", label: "Pending Orders", value: pick(s, ["pendingOrders", "pending"]) },
      { icon: "✅", label: "Accepted Orders", value: pick(s, ["acceptedOrders", "accepted"]) },
      { icon: "❌", label: "Rejected Orders", value: pick(s, ["rejectedOrders", "rejected"]) },
      { icon: "🚫", label: "Cancelled Orders", value: pick(s, ["cancelledOrders", "cancelled"]) },
    ],
    chart: (s) => [
      { label: "Total", value: pick(s, ["totalOrders", "total"]) },
      { label: "Pending", value: pick(s, ["pendingOrders", "pending"]) },
      { label: "Accepted", value: pick(s, ["acceptedOrders", "accepted"]) },
      { label: "Rejected", value: pick(s, ["rejectedOrders", "rejected"]) },
    ],
    cta: { href: "/browse", label: "🍕 Order a Pizza" },
  },
  admin: {
    title: "Admin Overview",
    fetch: () => api.getAdminOverview(),
    stats: (s) => [
      { icon: "👥", label: "Total Users", value: pick(s, ["totalUsers", "users", "registeredUsers"]) },
      { icon: "🏪", label: "Total Vendors", value: pick(s, ["totalVendors", "vendors"]) },
      { icon: "🙋", label: "Total Customers", value: pick(s, ["totalCustomers", "customers"]) },
      { icon: "🍕", label: "Total Menu Items", value: pick(s, ["totalMenuItems", "menuItems", "totalItems"]) },
      { icon: "⏳", label: "Pending Menu Items", value: pick(s, ["pendingMenuItems", "pendingItems", "pending"]) },
      { icon: "💳", label: "Total Transactions", value: pick(s, ["totalTransactions", "transactions"]) },
    ],
    chart: (s) => [
      { label: "Users", value: pick(s, ["totalUsers", "users", "registeredUsers"]) },
      { label: "Vendors", value: pick(s, ["totalVendors", "vendors"]) },
      { label: "Customers", value: pick(s, ["totalCustomers", "customers"]) },
      { label: "Menu Items", value: pick(s, ["totalMenuItems", "menuItems", "totalItems"]) },
      { label: "Pending", value: pick(s, ["pendingMenuItems", "pendingItems", "pending"]) },
      { label: "Transactions", value: pick(s, ["totalTransactions", "transactions"]) },
    ],
    cta: { href: "/dashboard/admin/menu-items", label: "Review Menu Items" },
  },
};

export default function DashboardOverview() {
  const { data: session } = useSession();
  const user = session?.user;
  const role = user?.role || "customer";
  const config = CONFIG[role] || CONFIG.customer;
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    config.fetch()
      .then((d) => { if (alive) setStats(pickStats(d)); })
      .catch((err) => { if (alive) { toast.error(err.message); setStats({}); } })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-black">{config.title}</h1>
          <p className="mt-1 text-muted-foreground">Welcome back, {user?.name} 👋 Here is what is happening on PizzaHub.</p>
        </div>
        <Link href={config.cta.href}><Button>{config.cta.label}</Button></Link>
      </div>
      {loading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-36" />)}
        </div>
      ) : (
        <>
          <StatCards stats={config.stats(stats, user)} />
          <BarChart title="At a Glance" data={config.chart(stats)} />
        </>
      )}
    </div>
  );
}
