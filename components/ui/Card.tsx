import { forwardRef, type HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg"
  interactive?: boolean
}

const paddingClasses = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, padding = "md", interactive = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "bg-white rounded-xl border border-pos-gray-200",
          "shadow-[0_1px_3px_rgba(0,0,0,0.06)]",
          paddingClasses[padding],
          interactive && [
            "cursor-pointer transition-all duration-150",
            "hover:border-pos-gray-300 hover:shadow-[0_2px_8px_rgba(0,0,0,0.08)]",
            "active:scale-[0.98]",
          ],
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Card.displayName = "Card"
