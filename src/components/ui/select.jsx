import { cn } from "@/lib/utils";

// Native select styled like shadcn's trigger (keeps forms simple + accessible).
export function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(
        "flex h-11 w-full cursor-pointer rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
