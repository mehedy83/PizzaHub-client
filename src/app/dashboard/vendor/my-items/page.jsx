"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { CATEGORIES, IMAGES } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusPill from "@/components/StatusPill";

export default function MyItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.getVendorMenu();
      setItems(d.items || d.menuItems || []);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const toggleAvailability = async (item) => {
    try {
      await api.setAvailability(item._id, !(item.isAvailable !== false));
      toast.success(`"${item.itemName}" is now ${item.isAvailable === false ? "available" : "unavailable"}.`);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await api.updateMenuItem(editing._id, {
        itemName: form.get("itemName"),
        category: form.get("category"),
        description: form.get("description"),
        price: Number(form.get("price")),
        location: form.get("location"),
      });
      toast.success("Menu item updated.");
      setEditing(null);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.deleteMenuItem(deleting._id);
      toast.success("Menu item deleted.");
      setDeleting(null);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-black">My Menu Items</h1>
          <p className="mt-1 text-muted-foreground">Only your items. New items stay <strong>Pending</strong> until an admin approves them.</p>
        </div>
        <Link href="/dashboard/vendor/add-item"><Button>➕ Add Menu Item</Button></Link>
      </div>

      {loading ? (
        <Skeleton className="h-72" />
      ) : items.length ? (
        <Table>
          <TableHeader><TableRow>
            <TableHead>Item</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead>
            <TableHead>Location</TableHead><TableHead>Status</TableHead><TableHead>Available</TableHead><TableHead>Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg">
                      <Image src={item.images?.[0] || IMAGES.fallback} alt="" fill sizes="64px" className="object-cover" />
                    </span>
                    <span className="font-bold">{item.itemName}</span>
                  </div>
                </TableCell>
                <TableCell>{item.category}</TableCell>
                <TableCell className="font-bold">{formatPrice(item.price)}</TableCell>
                <TableCell>{item.location}</TableCell>
                <TableCell><StatusPill status={item.status} /></TableCell>
                <TableCell>
                  <button
                    onClick={() => toggleAvailability(item)}
                    aria-label={`Toggle availability of ${item.itemName}`}
                    className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${item.isAvailable === false ? "bg-muted" : "bg-green-500"}`}
                  >
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${item.isAvailable === false ? "left-0.5" : "left-[22px]"}`} />
                  </button>
                  <span className="ml-2 text-xs font-semibold text-muted-foreground">{item.isAvailable === false ? "Off" : "On"}</span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing(item)}>Edit</Button>
                    <Button size="sm" variant="destructive" onClick={() => setDeleting(item)}>Delete</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Card><CardContent className="py-14 text-center">
          <p className="text-5xl">🍕</p>
          <h2 className="font-display mt-3 text-2xl font-bold">No menu items yet</h2>
          <p className="mt-2 text-muted-foreground">Add your first pizza — free vendors can publish up to 3 active items.</p>
          <Link href="/dashboard/vendor/add-item"><Button className="mt-5">Add Menu Item</Button></Link>
        </CardContent></Card>
      )}

      <Dialog open={!!editing} onClose={() => setEditing(null)} title="Edit Menu Item" description="Update your item details.">
        {editing && (
          <form onSubmit={saveEdit} className="space-y-4">
            <div className="space-y-1.5"><Label>Item Name</Label><Input name="itemName" required defaultValue={editing.itemName} /></div>
            <div className="space-y-1.5"><Label>Category</Label>
              <Select name="category" defaultValue={editing.category}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Description</Label><Textarea name="description" required defaultValue={editing.description} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Price ($)</Label><Input name="price" type="number" min="0" step="0.01" required defaultValue={editing.price} /></div>
              <div className="space-y-1.5"><Label>Location</Label><Input name="location" required defaultValue={editing.location} /></div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save Changes"}</Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog open={!!deleting} onClose={() => setDeleting(null)} title="Delete Menu Item?" description={deleting ? `"${deleting.itemName}" will be permanently removed.` : ""}>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="destructive" onClick={confirmDelete} disabled={busy}>{busy ? "Deleting…" : "Yes, Delete"}</Button>
        </div>
      </Dialog>
      <p className="text-sm text-muted-foreground"><Badge variant="warning">Pending</Badge> items are waiting for admin review · <Badge variant="destructive">Rejected</Badge> items are never shown to customers.</p>
    </div>
  );
}
