import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-orange-700",
        destructive: "bg-red-700 text-white shadow hover:bg-red-800",
        outline: "border border-border bg-card hover:bg-muted text-foreground",
        secondary: "bg-muted text-foreground hover:bg-orange-200 dark:hover:bg-orange-900",
        ghost: "hover:bg-muted text-foreground",
        dark: "bg-[#431407] text-orange-50 hover:bg-[#5b1d0a]",
        gold: "bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950 shadow hover:from-amber-500 hover:to-yellow-600",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export function Button({ className, variant, size, type = "button", ...props }) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
export { buttonVariants };
