"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import { CATEGORIES, IMAGES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import MenuCard from "@/components/MenuCard";
import Stars from "@/components/Stars";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08 } }),
};

const WHY = [
  { icon: "🔥", title: "Baked Fresh, Always", text: "Every pizza is made to order in a blazing-hot oven, never reheated, never sitting under a lamp." },
  { icon: "🛵", title: "Fast Local Delivery", text: "Local restaurants near you means your pizza arrives hot and cheesy, not cold and late." },
  { icon: "★", title: "Premium Vendors", text: "Premium badge shops are featured first — verified restaurants with unlimited menus." },
  { icon: "🛡️", title: "Safe & Simple Ordering", text: "Role-based accounts, protected orders and clear status tracking from pending to accepted." },
];

const STEPS = [
  { icon: "🔍", title: "1. Browse & Search", text: "Explore approved menu items, filter by category and location, sort by price." },
  { icon: "🍕", title: "2. Pick Your Pizza", text: "View photos, ratings, reviews and vendor info before you decide." },
  { icon: "📦", title: "3. Order & Track", text: "Choose a delivery date and address, then track your order status in your dashboard." },
];

const TESTIMONIALS = [
  { name: "Tanvir H.", role: "Regular customer, Dhaka", text: "The Meat Lovers from a premium vendor near me arrived still bubbling. Ordering took under a minute.", rating: 5 },
  { name: "Sharmin A.", role: "Vendor, Slice House", text: "Upgrading to Premium put my shop on the homepage. Orders doubled in the first week.", rating: 5 },
  { name: "Rafiul I.", role: "Customer, Chattogram", text: "Love the favorites list and the order timeline. I always know exactly where my pizza stands.", rating: 4 },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [menu, cats] = await Promise.allSettled([
          api.getMenu({ featured: "true", limit: 6 }),
          api.getCategories(),
        ]);
        if (menu.status === "fulfilled") setFeatured(menu.value.items || []);
        else setError(menu.reason?.message || "Menu is unavailable right now.");
        if (cats.status === "fulfilled") setCategories(cats.value.categories || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categoryCards = CATEGORIES.map((name, i) => ({
    name,
    count: categories.find((c) => c.name === name)?.count,
    image: IMAGES.category[i % IMAGES.category.length],
  }));

  return (
    <div>
      {/* Hero */}
      <section className="hero-gradient text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <motion.div initial="hidden" animate="show" variants={fadeUp}>
            <p className="mb-3 inline-block rounded-full bg-white/15 px-4 py-1 text-sm font-bold">🍕 Local restaurants · Fresh daily</p>
            <h1 className="font-display text-5xl font-black leading-[1.05] sm:text-6xl">
              Hot &amp; Fresh Pizza Delivered to Your Door
            </h1>
            <p className="mt-5 max-w-lg text-lg text-orange-50/90">
              Discover the best pizza shops around you, browse their menus, and get a
              piping-hot pizza delivered — classic, vegetarian, meat lovers and more.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/browse"><Button size="lg" variant="gold">Explore Pizza Menu</Button></Link>
              <Link href="/signup"><Button size="lg" variant="outline" className="border-white/50 bg-transparent text-white hover:bg-white/10">Join as Vendor</Button></Link>
            </div>
            <div className="mt-8 flex gap-8 text-sm font-bold">
              <span>★ 4.8 average rating</span><span>🛵 Fast delivery</span><span>🔥 Oven-fresh</span>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="relative">
            <Image src={IMAGES.hero} alt="Fresh pepperoni pizza" width={900} height={650} priority className="h-80 w-full rounded-[2rem] object-cover shadow-2xl sm:h-[26rem]" />
            <div className="absolute -bottom-4 left-4 rounded-2xl bg-white px-4 py-3 text-[#431407] shadow-xl">
              <p className="text-xs font-bold text-orange-700">FEATURED TODAY</p>
              <p className="font-display font-black">Wood-fired &amp; cheesy 🧀</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-bold uppercase tracking-widest text-primary">From premium &amp; popular shops</p>
            <h2 className="font-display text-4xl font-black">Featured Menu Items</h2>
          </div>
          <Link href="/browse" className="font-bold text-primary hover:underline">View all menu →</Link>
        </motion.div>
        {loading ? (
          <CardSkeletonGrid count={6} />
        ) : featured.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item, i) => (
              <motion.div key={item._id} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="h-full">
                <MenuCard item={item} />
              </motion.div>
            ))}
          </div>
        ) : (
          <Card><CardContent className="py-14 text-center">
            <p className="text-5xl">🍕</p>
            <h3 className="font-display mt-3 text-2xl font-bold">No featured pizzas yet</h3>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              {error || "Our vendors are still firing up their ovens. Approved menu items will appear here soon."}
            </p>
            <Link href="/browse"><Button className="mt-5">Browse Menu</Button></Link>
          </CardContent></Card>
        )}
      </section>

      {/* Categories */}
      <section className="bg-muted/50 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="mb-8 text-center">
            <p className="font-bold uppercase tracking-widest text-primary">Something for everyone</p>
            <h2 className="font-display text-4xl font-black">Pizza Categories</h2>
          </motion.div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categoryCards.map((cat, i) => (
              <motion.div key={cat.name} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
                <Link href={`/browse?category=${encodeURIComponent(cat.name)}`} className="group relative block h-44 overflow-hidden rounded-2xl shadow-sm">
                  <Image src={cat.image} alt={cat.name} fill sizes="(max-width:1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <span className="absolute bottom-4 left-4 text-white">
                    <span className="font-display block text-xl font-black">{cat.name}</span>
                    <span className="text-sm font-semibold text-orange-100">
                      {cat.count !== undefined ? `${cat.count} item${cat.count === 1 ? "" : "s"} · ` : ""}Explore →
                    </span>
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 text-center">
          <p className="font-bold uppercase tracking-widest text-primary">The PizzaHub promise</p>
          <h2 className="font-display text-4xl font-black">Why Choose PizzaHub?</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w, i) => (
            <motion.div key={w.title} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="h-full">
              <Card className="h-full text-center"><CardContent className="pt-6">
                <p className="text-4xl">{w.icon}</p>
                <h3 className="font-display mt-3 text-xl font-bold">{w.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{w.text}</p>
              </CardContent></Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="hero-gradient py-16 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="font-display mb-10 text-center text-4xl font-black">How PizzaHub Works</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <motion.div key={s.title} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center">
                <p className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-3xl">{s.icon}</p>
                <h3 className="font-display mt-4 text-2xl font-bold">{s.title}</h3>
                <p className="mt-2 text-orange-50/90">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 text-center">
          <p className="font-bold uppercase tracking-widest text-primary">Pizza lovers say</p>
          <h2 className="font-display text-4xl font-black">Customer Testimonials</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.div key={t.name} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="h-full">
              <Card className="h-full"><CardContent className="pt-6">
                <Stars rating={t.rating} />
                <p className="mt-3 text-muted-foreground">“{t.text}”</p>
                <p className="mt-4 font-bold">{t.name}</p>
                <p className="text-sm text-muted-foreground">{t.role}</p>
              </CardContent></Card>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
