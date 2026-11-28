import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const gaya = {
  sukses: "bg-emerald-100 text-emerald-800",
  peringatan: "bg-amber-100 text-amber-800",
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
