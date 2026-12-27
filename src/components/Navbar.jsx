"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { signOut, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { data: session } = useSession();
  const user = session?.user;
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => { setOpen(false); setMobile(false); }, [pathname]);
  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const logout = async () => {
    await signOut();
    toast.success("Logged out. See you soon!");
    router.push("/");
    router.refresh();
  };

  const linkCls = (href) =>
    `rounded-full px-3.5 py-2 text-sm font-bold transition-colors hover:bg-muted ${pathname === href ? "text-primary" : ""}`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4">
          <Link href="/" className="font-display text-2xl font-black text-[#7f1d1d] dark:text-orange-300">
            🍕 Pizza<span className="text-primary">Hub</span>
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            <Link className={linkCls("/")} href="/">Home</Link>
            <Link className={linkCls("/browse")} href="/browse">Browse Menu</Link>
            {user && <Link className={linkCls("/dashboard")} href="/dashboard">Dashboard</Link>}
          </div>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            {!user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Button variant="outline" size="sm" onClick={() => router.push("/signin")}>Sign In</Button>
                <Button size="sm" onClick={() => router.push("/signup")}>Sign Up</Button>
              </div>
            ) : (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setOpen((v) => !v)}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 hover:bg-muted"
                  aria-haspopup="menu"
                  aria-expanded={open}
                >
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt={user.name || "Profile"} className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-black text-white">
                      {(user.name || "P")[0].toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-28 truncate text-sm font-bold sm:block">{user.name}</span>
                  <span className="text-xs">▾</span>
                </button>
                {open && (
                  <div role="menu" className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                    <div className="border-b border-border px-4 py-3">
                      <p className="truncate font-bold">{user.name}</p>
                      <p className="truncate text-xs capitalize text-muted-foreground">{user.email} · {user.role || "customer"}</p>
                    </div>
                    <Link href="/dashboard" className="block px-4 py-2.5 text-sm font-semibold hover:bg-muted">Dashboard</Link>
                    <Link href="/dashboard/profile" className="block px-4 py-2.5 text-sm font-semibold hover:bg-muted">Profile Settings</Link>
                    <button onClick={logout} className="block w-full cursor-pointer px-4 py-2.5 text-left text-sm font-semibold text-red-700 hover:bg-muted dark:text-red-300">Logout</button>
                  </div>
                )}
              </div>
            )}
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobile((v) => !v)} aria-label="Menu">☰</Button>
          </div>
        </nav>
        {mobile && (
          <div className="border-t border-border px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              <Link className={linkCls("/")} href="/">Home</Link>
              <Link className={linkCls("/browse")} href="/browse">Browse Menu</Link>
              {user && <Link className={linkCls("/dashboard")} href="/dashboard">Dashboard</Link>}
              {!user && (
                <>
                  <Link className={linkCls("/signin")} href="/signin">Sign In</Link>
                  <Link className={linkCls("/signup")} href="/signup">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
      {user?.isBlocked && (
        <div className="bg-red-700 px-4 py-2.5 text-center text-sm font-bold text-white">
          ⛔ Your account has been blocked by an admin. Protected PizzaHub features are unavailable — please contact support.
        </div>
      )}
    </>
  );
}
