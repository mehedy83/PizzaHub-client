"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { IMAGES } from "@/lib/constants";
import { formatDate, orderCustomer, orderCustomerEmail, orderItemImage, orderItemName } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import StatusPill from "@/components/StatusPill";

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.getVendorOrders();
      setOrders(d.orders || []);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (order, status) => {
    setBusyId(order._id);
    try {
      await api.setOrderStatus(order._id, status);
      toast.success(`Order ${status}.`);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setBusyId(""); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-black">Customer Orders</h1>
        <p className="mt-1 text-muted-foreground">Accept or reject pending orders. Only pending orders can be actioned, and only once.</p>
      </div>
      {loading ? <Skeleton className="h-72" /> : orders.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {orders.map((o) => (
            <Card key={o._id} className="h-full"><CardContent className="flex h-full gap-4 pt-5">
              <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl">
                <Image src={orderItemImage(o) || IMAGES.fallback} alt="" fill sizes="96px" className="object-cover" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-xl font-bold leading-tight">{orderItemName(o)}</h2>
                  <StatusPill status={o.status} />
                </div>
                <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                  <p>👤 {orderCustomer(o)}{orderCustomerEmail(o) ? ` · ${orderCustomerEmail(o)}` : ""}</p>
                  <p>📅 Delivery: {formatDate(o.deliveryDate)}</p>
                  <p>📍 {o.deliveryAddress || "—"}</p>
                  {o.message && <p>💬 “{o.message}”</p>}
                  <p>🕐 Requested: {formatDate(o.createdAt)}</p>
                </div>
                {String(o.status).toLowerCase() === "pending" && (
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" disabled={busyId === o._id} onClick={() => act(o, "accepted")}>✓ Accept</Button>
                    <Button size="sm" variant="destructive" disabled={busyId === o._id} onClick={() => act(o, "rejected")}>✕ Reject</Button>
                  </div>
                )}
              </div>
            </CardContent></Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="py-14 text-center">
          <p className="text-5xl">📦</p>
          <h2 className="font-display mt-3 text-2xl font-bold">No orders yet</h2>
          <p className="mt-2 text-muted-foreground">Customer orders for your menu items will appear here.</p>
        </CardContent></Card>
      )}
    </div>
  );
}
