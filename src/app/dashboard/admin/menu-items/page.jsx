"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { CATEGORIES, IMAGES } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusPill from "@/components/StatusPill";

export default function AdminMenuItemsPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.getAdminMenu({ search, category, status });
      setItems(d.items || d.menuItems || []);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  }, [search, category, status]);

  useEffect(() => {
    const t = setTimeout(load, 350);
    return () => clearTimeout(t);
  }, [load]);

  const setItemStatus = async (item, next) => {
    setBusyId(item._id);
    try {
      await api.setAdminMenuStatus(item._id, next);
      toast.success(`"${item.itemName}" is now ${next}.`);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setBusyId(""); }
  };

  const confirmDelete = async () => {
    setBusyId(deleting._id);
    try {
      await api.deleteAdminMenuItem(deleting._id);
      toast.success("Menu item deleted.");
      setDeleting(null);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setBusyId(""); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-black">Manage Menu Items</h1>
        <p className="mt-1 text-muted-foreground">Review pending items, approve or reject them, change published status, or delete inappropriate items.</p>
      </div>
      <Card><CardContent className="grid gap-3 pt-5 sm:grid-cols-3">
        <Input placeholder="🔍 Search items…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search menu items" />
        <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="inactive">Inactive</option>
        </Select>
      </CardContent></Card>

      {loading ? <Skeleton className="h-72" /> : items.length ? (
        <Table>
          <TableHeader><TableRow>
            <TableHead>Item</TableHead><TableHead>Vendor</TableHead><TableHead>Price</TableHead>
            <TableHead>Status</TableHead><TableHead>Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg">
                      <Image src={item.images?.[0] || IMAGES.fallback} alt="" fill sizes="64px" className="object-cover" />
                    </span>
                    <span>
                      <span className="block font-bold">{item.itemName}</span>
                      <span className="text-xs text-muted-foreground">{item.category} · {item.location}</span>
                    </span>
                  </div>
                </TableCell>
                <TableCell>{item.businessName || item.vendorName || "—"}</TableCell>
                <TableCell className="font-bold">{formatPrice(item.price)}</TableCell>
                <TableCell><StatusPill status={item.status} /></TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    {item.status !== "approved" && (
                      <Button size="sm" disabled={busyId === item._id} onClick={() => setItemStatus(item, "approved")}>Approve</Button>
                    )}
                    {item.status !== "rejected" && (
                      <Button size="sm" variant="destructive" disabled={busyId === item._id} onClick={() => setItemStatus(item, "rejected")}>Reject</Button>
                    )}
                    {item.status === "approved" && (
                      <Button size="sm" variant="outline" disabled={busyId === item._id} onClick={() => setItemStatus(item, "inactive")}>Make Inactive</Button>
                    )}
                    <Button size="sm" variant="outline" className="text-red-700 dark:text-red-300" onClick={() => setDeleting(item)}>Delete</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Card><CardContent className="py-14 text-center">
          <p className="text-5xl">🍕</p>
          <h2 className="font-display mt-3 text-2xl font-bold">No menu items found</h2>
          <p className="mt-2 text-muted-foreground">Try a different search, category or status filter.</p>
        </CardContent></Card>
      )}

      <Dialog open={!!deleting} onClose={() => setDeleting(null)} title="Delete Menu Item?" description={deleting ? `"${deleting.itemName}" will be permanently removed from PizzaHub.` : ""}>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="destructive" onClick={confirmDelete} disabled={busyId === deleting?._id}>Yes, Delete</Button>
        </div>
      </Dialog>
    </div>
  );
}
