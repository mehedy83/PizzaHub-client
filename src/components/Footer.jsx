import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#2b0f08] text-orange-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-2xl font-black">🍕 Pizza<span className="text-orange-400">Hub</span></p>
          <p className="mt-3 text-sm leading-relaxed text-orange-200/80">
            Hot, fresh pizza from local restaurants, delivered to your door. Discover shops,
            browse menus and order in minutes.
          </p>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">Explore</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-orange-300" href="/">Home</Link></li>
            <li><Link className="hover:text-orange-300" href="/browse">Browse Menu</Link></li>
            <li><Link className="hover:text-orange-300" href="/signup">Become a Vendor</Link></li>
            <li><Link className="hover:text-orange-300" href="/dashboard">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">Contact</h3>
          <ul className="space-y-2 text-sm text-orange-200/80">
            <li>📍 PizzaHub HQ, Dhaka, Bangladesh</li>
            <li>✉️ hello@pizzahub.example.com</li>
            <li>📞 +880 1700-000000</li>
            <li>🕐 Open daily, 10 AM – 11 PM</li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">Follow Us</h3>
          <div className="flex gap-3">
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="PizzaHub on X" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 font-black hover:bg-orange-600">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L2.8 2h6.4l4.4 5.9L18.9 2zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20z"/></svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="PizzaHub on Facebook" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 font-black hover:bg-orange-600">f</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="PizzaHub on Instagram" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-orange-600">◎</a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="PizzaHub on YouTube" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-orange-600">▶</a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-orange-200/70">
        © {new Date().getFullYear()} PizzaHub. All rights reserved. Made fresh daily 🍕
      </div>
    </footer>
  );
}
