"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusPill from "@/components/StatusPill";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTransactions()
      .then((d) => setTransactions(d.transactions || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const vendorOf = (t) =>
    t.businessName || t.vendorName || t.vendor?.businessName || t.vendor?.name || t.vendorId?.businessName || t.vendorId?.name || "Vendor";
  const emailOf = (t) => t.vendorEmail || t.vendor?.email || t.vendorId?.email || "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-black">Transactions</h1>
        <p className="mt-1 text-muted-foreground">Stripe subscription payments across the platform. This record is read-only.</p>
      </div>
      {loading ? <Skeleton className="h-72" /> : transactions.length ? (
        <Table>
          <TableHeader><TableRow>
            <TableHead>Vendor</TableHead><TableHead>Plan</TableHead><TableHead>Amount</TableHead>
            <TableHead>Status</TableHead><TableHead>Date</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {transactions.map((t) => (
              <TableRow key={t._id || t.stripeSessionId}>
                <TableCell>
                  <span className="block font-bold">{vendorOf(t)}</span>
                  {emailOf(t) && <span className="text-xs text-muted-foreground">{emailOf(t)}</span>}
                </TableCell>
                <TableCell className="capitalize">{t.plan || "premium"}</TableCell>
                <TableCell className="font-bold">
                  {t.currency ? `${String(t.currency).toUpperCase()} ` : "$"}{Number(t.amount || 0).toFixed(2)}
                </TableCell>
                <TableCell><StatusPill status={t.status} /></TableCell>
                <TableCell>{formatDate(t.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Card><CardContent className="py-14 text-center">
          <p className="text-5xl">💳</p>
          <h2 className="font-display mt-3 text-2xl font-bold">No transactions yet</h2>
          <p className="mt-2 text-muted-foreground">Vendor Premium payments confirmed by Stripe webhooks will appear here.</p>
        </CardContent></Card>
      )}
    </div>
  );
}
