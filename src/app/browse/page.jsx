"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { CATEGORIES, LOCATIONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import MenuCard from "@/components/MenuCard";

function BrowseInner() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getMenu({ search, category, location, sort });
      setItems(data.items || []);
    } catch (err) {
      setItems([]);
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category, location, sort]);

  // Debounce typing / filter changes into one API call with query params.
  useEffect(() => {
    const t = setTimeout(load, 350);
    return () => clearTimeout(t);
  }, [load]);

  const reset = () => { setSearch(""); setCategory(""); setLocation(""); setSort(""); };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <p className="font-bold uppercase tracking-widest text-primary">Approved &amp; active items</p>
      <h1 className="font-display text-4xl font-black sm:text-5xl">Browse Menu</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Search by name, filter by category and location, and sort by price. Sign in to view details and order.
      </p>

      <Card className="mt-8"><CardContent className="grid gap-3 pt-5 sm:grid-cols-2 lg:grid-cols-5">
        <Input placeholder="🔍 Search pizza by name…" value={search} onChange={(e) => setSearch(e.target.value)} className="lg:col-span-2" aria-label="Search by name" />
        <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={location} onChange={(e) => setLocation(e.target.value)} aria-label="Filter by location">
          <option value="">All Locations</option>
          {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by price">
          <option value="">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </Select>
      </CardContent></Card>

      <div className="mt-8">
        {loading ? (
          <CardSkeletonGrid count={6} />
        ) : items.length ? (
          <>
            <p className="mb-4 text-sm font-semibold text-muted-foreground">{items.length} item{items.length === 1 ? "" : "s"} found</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => <MenuCard key={item._id} item={item} />)}
            </div>
          </>
        ) : (
          <Card><CardContent className="py-16 text-center">
            <p className="text-6xl">🍕</p>
            <h2 className="font-display mt-3 text-2xl font-bold">No pizzas found</h2>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              {error || "Nothing matches your search and filters yet. Try a different name, category or location."}
            </p>
            <Button className="mt-5" onClick={reset}>Clear Filters</Button>
          </CardContent></Card>
        )}
      </div>
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12"><CardSkeletonGrid count={6} /></div>}>
      <BrowseInner />
    </Suspense>
  );
}
