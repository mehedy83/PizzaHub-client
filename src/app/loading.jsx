import { CardSkeletonGrid, Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Skeleton className="mb-6 h-10 w-64" />
      <CardSkeletonGrid count={6} />
    </div>
  );
}
