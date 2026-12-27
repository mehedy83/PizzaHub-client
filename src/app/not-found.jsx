import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <p className="text-7xl">🍕</p>
      <h1 className="font-display mt-4 text-6xl font-black text-[#7f1d1d] dark:text-orange-300">404</h1>
      <h2 className="font-display mt-2 text-2xl font-bold">This slice doesn&apos;t exist</h2>
      <p className="mt-2 text-muted-foreground">The page you are looking for may have been eaten, moved, or never baked.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/"><Button size="lg">Go Home</Button></Link>
        <Link href="/browse"><Button size="lg" variant="outline">Browse Menu</Button></Link>
      </div>
    </div>
  );
}
