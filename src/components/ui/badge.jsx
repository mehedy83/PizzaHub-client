import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold",
  {
    variants: {
      variant: {
        default: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100",
        premium: "bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950 shadow",
        success: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
        warning: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
        destructive: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
        muted: "bg-muted text-muted-foreground",
        dark: "bg-[#431407] text-orange-50",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
export { badgeVariants };
