import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide", {
  variants: {
    variant: {
      default: "bg-navy text-white",
      gold: "bg-gold text-navy",
      ivory: "bg-ivory text-navy",
      success: "bg-green-100 text-green-800",
      muted: "bg-navy/10 text-navy",
      danger: "bg-red-100 text-red-800",
      outline: "border border-navy/20 text-navy",
    },
  },
  defaultVariants: { variant: "default" },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
