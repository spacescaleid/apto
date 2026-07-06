import { type HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type BadgeVariant =
  | "aktif"
  | "trial"
  | "grace"
  | "locked"
  | "aman"
  | "menipis"
  | "habis"
  | "neutral"
  | "info"

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const variantClasses: Record<BadgeVariant, string> = {
  aktif: "bg-pos-green-100 text-pos-green-700",
  trial: "bg-pos-primary-100 text-pos-primary-800",
  grace: "bg-pos-amber-100 text-pos-amber-700",
  locked: "bg-pos-red-100 text-pos-red-700",
  aman: "bg-pos-green-100 text-pos-green-700",
  menipis: "bg-pos-amber-100 text-pos-amber-700",
  habis: "bg-pos-red-100 text-pos-red-700",
  neutral: "bg-pos-gray-100 text-pos-gray-700",
  info: "bg-pos-primary-100 text-pos-primary-800",
}

export function Badge({
  className,
  variant = "neutral",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5",
        "rounded-full text-xs font-medium",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
