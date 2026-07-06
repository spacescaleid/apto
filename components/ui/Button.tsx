"use client"

import { forwardRef, type ButtonHTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type ButtonVariant = "primary" | "success" | "danger" | "secondary" | "ghost"
type ButtonSize = "sm" | "md" | "lg" | "icon"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-pos-primary-800 text-white hover:bg-pos-primary-700 active:bg-pos-primary-900",
  success:
    "bg-pos-green-700 text-white hover:bg-pos-green-600 active:bg-pos-green-700",
  danger:
    "bg-white text-pos-red-600 border border-pos-red-600 hover:bg-pos-red-600 hover:text-white",
  secondary:
    "bg-white text-pos-gray-700 border border-pos-gray-300 hover:bg-pos-gray-100",
  ghost:
    "bg-transparent text-pos-gray-700 hover:bg-pos-gray-100",
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-13 font-medium",
  md: "h-11 px-4 text-sm font-medium",
  lg: "h-touch-lg px-6 text-base font-semibold",
  icon: "h-11 w-11 p-0",
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl",
          "transition-all duration-150 no-select",
          "active:scale-[0.97]",
          "disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100",
          "focus-visible:ring-2 focus-visible:ring-offset-2",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading ? (
          <>
            <span className="inline-block h-4 w-4 rounded-full border-2 border-current border-r-transparent animate-spin" />
            <span>Memproses...</span>
          </>
        ) : (
          children
        )}
      </button>
    )
  }
)

Button.displayName = "Button"
