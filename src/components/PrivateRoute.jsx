"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { CardSkeletonGrid } from "@/components/ui/skeleton";

// Waits for the session check to finish before redirecting, so a
// logged-in user reloading a private route is not sent to Sign In.
export default function PrivateRoute({ children }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session?.user) router.replace("/signin");
  }, [isPending, session, router]);

  if (isPending || !session?.user) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <CardSkeletonGrid count={3} />
      </div>
    );
  }
  return children;
}
