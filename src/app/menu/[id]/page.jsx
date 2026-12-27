"use client";

import { use, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { IMAGES } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import PrivateRoute from "@/components/PrivateRoute";
import Stars from "@/components/Stars";
import StatusPill from "@/components/StatusPill";

function MenuDetails({ id }) {
  const { data: session } = useSession();
  const user = session?.user;
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImg, setActiveImg] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getMenuItem(id);
      setItem(data.item);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (user?.role !== "customer") return;
    api.getFavorites()
      .then((d) => {
        const favs = d.favorites || d.items || [];
        setIsFavorite(favs.some((f) => (f._id || f.itemId || f) === id || f.itemId?._id === id));
      })
      .catch(() => {});
  }, [user?.role, id]);

  const toggleFavorite = async () => {
    try {
      if (isFavorite) { await api.removeFavorite(id); toast.success("Removed from favorites."); }
      else { await api.addFavorite(id); toast.success("Added to favorites ❤️"); }
      setIsFavorite((v) => !v);
    } catch (err) { toast.error(err.message); }
  };

  const order = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setOrdering(true);
    try {
      await api.placeOrder({
        itemId: id,
        deliveryDate: form.get("deliveryDate"),
        deliveryAddress: form.get("deliveryAddress"),
        message: form.get("message") || "",
      });
      toast.success("Order placed! The vendor will review it shortly 🍕");
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error(err.message);
    } finally { setOrdering(false); }
  };

  const review = async (e) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setReviewing(true);
    try {
      await api.addReview(id, { rating: Number(form.get("rating")), comment: form.get("comment") });
      toast.success("Thanks for your review!");
      formEl.reset();
      load();
    } catch (err) { toast.error(err.message); }
    finally { setReviewing(false); }
  };

  if (loading) {
    return (
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-2">
        <Skeleton className="h-96" />
        <div className="space-y-4"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-5 w-1/2" /><Skeleton className="h-40" /></div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-6xl">😕</p>
        <h1 className="font-display mt-3 text-3xl font-black">Item not found</h1>
        <p className="mt-2 text-muted-foreground">{error || "This menu item may be invalid, removed, or not approved yet."}</p>
        <Link href="/browse"><Button size="lg" className="mt-6">Back to Browse Menu</Button></Link>
      </div>
    );
  }

  const images = item.images?.length ? item.images : [IMAGES.fallback];
  const isPremium = String(item.vendorPlan || "").toLowerCase() === "premium";
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Link href="/browse" className="font-bold text-primary hover:underline">← Back to Browse Menu</Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="relative h-80 overflow-hidden rounded-3xl sm:h-96">
            <Image src={images[activeImg] || images[0]} alt={item.itemName} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
            {isPremium && <Badge variant="premium" className="absolute left-4 top-4">★ Premium Vendor</Badge>}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((src, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`relative h-20 w-24 cursor-pointer overflow-hidden rounded-xl ring-offset-2 ${i === activeImg ? "ring-2 ring-primary" : "opacity-70 hover:opacity-100"}`} aria-label={`Image ${i + 1}`}>
                  <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{item.category}</Badge>
            {item.status && <StatusPill status={item.status} />}
            {item.isAvailable === false && <Badge variant="destructive">Unavailable</Badge>}
          </div>
          <h1 className="font-display mt-3 text-4xl font-black sm:text-5xl">{item.itemName}</h1>
          <div className="mt-2 flex items-center gap-2">
            <Stars rating={item.avgRating} />
            <span className="text-sm text-muted-foreground">({item.reviews?.length || 0} review{(item.reviews?.length || 0) === 1 ? "" : "s"})</span>
          </div>
          <p className="mt-4 leading-relaxed text-muted-foreground">{item.description}</p>
          <p className="font-display mt-5 text-4xl font-black text-primary">{formatPrice(item.price)}</p>
          <div className="mt-5 space-y-1.5 rounded-2xl bg-muted/60 p-4 text-sm">
            <p>🏪 <strong>{item.businessName || item.vendorName || "PizzaHub vendor"}</strong>{isPremium ? " · ★ Premium" : ""}</p>
            <p>📍 {item.location || "—"}</p>
            {item.vendorName && item.businessName && <p>👤 {item.vendorName}</p>}
          </div>
          {user?.role === "customer" && (
            <Button variant="outline" className="mt-4" onClick={toggleFavorite}>
              {isFavorite ? "❤️ Saved to Favorites" : "🤍 Add to Favorites"}
            </Button>
          )}

          <Card className="mt-6"><CardContent className="pt-5">
            <h2 className="font-display text-2xl font-bold">Order This Pizza</h2>
            {user?.isBlocked ? (
              <p className="mt-3 rounded-xl bg-red-50 p-4 font-semibold text-red-800 dark:bg-red-950 dark:text-red-200">⛔ Your account is blocked, so ordering is unavailable.</p>
            ) : user?.role !== "customer" ? (
              <p className="mt-3 rounded-xl bg-muted p-4 font-semibold text-muted-foreground">
                {user?.role === "vendor"
                  ? "Vendors cannot place customer orders. Sign in with a customer account to order."
                  : "Admins cannot place customer orders. Sign in with a customer account to order."}
              </p>
            ) : (
              <form onSubmit={order} className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="deliveryDate">Delivery Date</Label>
                  <Input id="deliveryDate" name="deliveryDate" type="date" min={today} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="deliveryAddress">Delivery Address</Label>
                  <Input id="deliveryAddress" name="deliveryAddress" required placeholder="House, road, area, city" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message">Additional Message / Special Instructions</Label>
                  <Textarea id="message" name="message" placeholder="Extra cheese, less spicy…" />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={ordering || item.isAvailable === false}>
                  {ordering ? "Placing order…" : item.isAvailable === false ? "Currently Unavailable" : "Place Order 🍕"}
                </Button>
              </form>
            )}
          </CardContent></Card>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="font-display text-3xl font-black">Reviews &amp; Ratings</h2>
          {item.reviews?.length ? (
            <div className="mt-5 space-y-4">
              {item.reviews.map((r, i) => (
                <Card key={r._id || i}><CardContent className="pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold">{r.customerName || r.name || r.userName || "Pizza lover"}</p>
                    <Stars rating={r.rating} />
                  </div>
                  <p className="mt-2 text-muted-foreground">{r.comment}</p>
                  {r.createdAt && <p className="mt-2 text-xs text-muted-foreground">{formatDate(r.createdAt)}</p>}
                </CardContent></Card>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-muted-foreground">No reviews yet — be the first to rate this pizza.</p>
          )}
        </div>
        {user?.role === "customer" && !user?.isBlocked && (
          <Card className="h-fit"><CardContent className="pt-5">
            <h3 className="font-display text-xl font-bold">Write a Review</h3>
            <form onSubmit={review} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="rating">Your Rating</Label>
                <Select id="rating" name="rating" defaultValue="5">
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="comment">Comment</Label>
                <Textarea id="comment" name="comment" required placeholder="How was it?" />
              </div>
              <Button type="submit" className="w-full" disabled={reviewing}>{reviewing ? "Posting…" : "Post Review"}</Button>
            </form>
          </CardContent></Card>
        )}
      </section>
    </div>
  );
}

export default function MenuDetailsPage({ params }) {
  const { id } = use(params);
  return (
    <PrivateRoute>
      <MenuDetails id={id} />
    </PrivateRoute>
  );
}
