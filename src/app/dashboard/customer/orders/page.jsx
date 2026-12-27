"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { IMAGES } from "@/lib/constants";
import { formatDate, orderItemImage, orderItemName, orderVendor } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import StatusPill from "@/components/StatusPill";

function Timeline({ status }) {
  const s = String(status || "pending").toLowerCase();
  const steps = ["Pending", s === "rejected" ? "Rejected" : s === "cancelled" ? "Cancelled" : "Accepted"];
  const done = s !== "pending";
  const bad = s === "rejected" || s === "cancelled";
  return (
    <div className="mt-4 flex items-center" aria-label={`Order status: ${s}`}>
      {steps.map((label, i) => (
        <div key={label} className={`flex items-center ${i === 0 ? "" : "flex-1"}`}>
          {i > 0 && <span className={`mx-2 h-1 flex-1 rounded ${done ? (bad ? "bg-red-400" : "bg-green-500") : "bg-muted"}`} />}
          <span className="flex flex-col items-center gap-1">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-black text-white ${
              i === 0 ? "bg-amber-500" : done ? (bad ? "bg-red-500" : "bg-green-500") : "bg-muted text-muted-foreground"
            }`}>{i === 0 ? "⏳" : bad ? "✕" : "✓"}</span>
            <span className="text-xs font-bold">{label}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.getCustomerOrders();
      setOrders(d.orders || []);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const confirmCancel = async () => {
    setBusy(true);
    try {
      await api.cancelOrder(cancelling._id);
      toast.success("Order cancelled.");
      setCancelling(null);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-black">My Orders</h1>
          <p className="mt-1 text-muted-foreground">Track your orders. Only pending orders can be cancelled.</p>
        </div>
        <Link href="/browse"><Button>🍕 Order More Pizza</Button></Link>
      </div>
      {loading ? <Skeleton className="h-72" /> : orders.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {orders.map((o) => (
            <Card key={o._id} className="h-full"><CardContent className="pt-5">
              <div className="flex gap-4">
                <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl">
                  <Image src={orderItemImage(o) || IMAGES.fallback} alt="" fill sizes="96px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-xl font-bold leading-tight">{orderItemName(o)}</h2>
                    <StatusPill status={o.status} />
                  </div>
                  <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                    <p>🏪 {orderVendor(o)}</p>
                    <p>📅 Delivery: {formatDate(o.deliveryDate)}</p>
                    <p>📍 {o.deliveryAddress || "—"}</p>
                    {o.message && <p>💬 “{o.message}”</p>}
                    <p>🕐 Requested: {formatDate(o.createdAt)}</p>
                  </div>
                </div>
              </div>
              <Timeline status={o.status} />
              {String(o.status).toLowerCase() === "pending" && (
                <Button variant="destructive" size="sm" className="mt-4" onClick={() => setCancelling(o)}>
                  Cancel Order
                </Button>
              )}
            </CardContent></Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="py-14 text-center">
          <p className="text-5xl">📦</p>
          <h2 className="font-display mt-3 text-2xl font-bold">No orders yet</h2>
          <p className="mt-2 text-muted-foreground">Your pizza orders and their status timeline will appear here.</p>
          <Link href="/browse"><Button className="mt-5">Browse Menu</Button></Link>
        </CardContent></Card>
      )}

      <Dialog open={!!cancelling} onClose={() => setCancelling(null)} title="Cancel this order?" description={cancelling ? `Your pending order for "${orderItemName(cancelling)}" will be cancelled.` : ""}>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setCancelling(null)}>Keep Order</Button>
          <Button variant="destructive" onClick={confirmCancel} disabled={busy}>{busy ? "Cancelling…" : "Yes, Cancel"}</Button>
        </div>
      </Dialog>
    </div>
  );
}
