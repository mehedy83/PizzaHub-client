"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { IMAGES } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Stars from "./Stars";

export default function MenuCard({ item }) {
  const router = useRouter();
  const { data: session } = useSession();
  const isPremium = String(item.vendorPlan || "").toLowerCase() === "premium";

  const viewDetails = () => {
    if (!session?.user) {
      toast.error("Please sign in to view item details and order.");
      router.push("/signin");
      return;
    }
    router.push(`/menu/${item._id}`);
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative h-48 w-full shrink-0">
        <Image
          src={item.images?.[0] || IMAGES.fallback}
          alt={item.itemName || "Pizza"}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
        {isPremium && <Badge variant="premium" className="absolute left-3 top-3">★ Premium</Badge>}
        <Badge variant="dark" className="absolute right-3 top-3">{formatPrice(item.price)}</Badge>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-xl font-bold leading-tight">{item.itemName}</h3>
          <Stars rating={item.avgRating} />
        </div>
        <p className="text-sm font-semibold text-primary">{item.category}</p>
        <p className="line-clamp-2 flex-1 text-sm text-muted-foreground">
          {item.description || "Fresh from the oven, made to order."}
        </p>
        <p className="text-sm text-muted-foreground">
          📍 {item.location || "—"} · {item.businessName || item.vendorName || "PizzaHub vendor"}
        </p>
        <Button onClick={viewDetails} className="mt-2 w-full">View Details</Button>
      </div>
    </Card>
  );
}
