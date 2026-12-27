"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import MenuCard from "@/components/MenuCard";

export default function FavoritesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.getFavorites();
      const favs = d.favorites || d.items || [];
      // Favorites may be items directly or { itemId: populatedItem } wrappers.
      setItems(favs.map((f) => (f.itemId && typeof f.itemId === "object" ? f.itemId : f.item || f)).filter((i) => i?.itemName));
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const remove = async (item) => {
    try {
      await api.removeFavorite(item._id);
      toast.success("Removed from favorites.");
      setItems((prev) => prev.filter((i) => i._id !== item._id));
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-black">My Favorites ❤️</h1>
        <p className="mt-1 text-muted-foreground">Pizzas you saved for a quick reorder.</p>
      </div>
      {loading ? <CardSkeletonGrid count={3} /> : items.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item._id} className="flex h-full flex-col gap-2">
              <div className="flex-1"><MenuCard item={item} /></div>
              <Button variant="outline" onClick={() => remove(item)}>💔 Remove from Favorites</Button>
            </div>
          ))}
        </div>
      ) : (
        <Card><CardContent className="py-14 text-center">
          <p className="text-5xl">🤍</p>
          <h2 className="font-display mt-3 text-2xl font-bold">No favorites yet</h2>
          <p className="mt-2 text-muted-foreground">Tap “Add to Favorites” on any pizza details page to save it here.</p>
          <Link href="/browse"><Button className="mt-5">Browse Menu</Button></Link>
        </CardContent></Card>
      )}
    </div>
  );
}
