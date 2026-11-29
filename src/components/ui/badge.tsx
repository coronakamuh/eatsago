import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const gaya = {
  sukses: "bg-emerald-100 text-emerald-900",
  peringatan: "bg-primary/50 text-foreground",
  netral: "bg-secondary text-secondary-foreground",
};

export function Badge({
  variant = "netral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: keyof typeof gaya }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        gaya[variant],
        className
      )}
      {...props}
    />
  );
}
