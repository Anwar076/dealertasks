import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium", {
  variants: {
    variant: {
      neutral: "bg-slate-100 text-slate-700",
      blue: "bg-blue-100 text-blue-700",
      green: "bg-emerald-100 text-emerald-700",
      amber: "bg-amber-100 text-amber-700",
      red: "bg-red-100 text-red-700",
    },
  },
  defaultVariants: { variant: "neutral" },
});

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
