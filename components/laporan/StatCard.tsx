"use client"

import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

interface Props {
  label: string
  value: string
  icon: ReactNode
  variant?: "primary" | "success" | "amber" | "neutral"
  subtitle?: string
}

const variantClasses = {
  primary: "bg-pos-primary-50 text-pos-primary-800 border-pos-primary-100",
  success: "bg-pos-green-50 text-pos-green-700 border-pos-green-100",
  amber: "bg-pos-amber-50 text-pos-amber-700 border-pos-amber-100",
  neutral: "bg-white text-pos-gray-900 border-pos-gray-200",
}

export function StatCard({ label, value, icon, variant = "neutral", subtitle }: Props) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        variantClasses[variant]
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="opacity-70">{icon}</div>
        <p className="text-11 font-medium uppercase tracking-wider opacity-80">
          {label}
        </p>
      </div>

      <p className="text-2xl font-bold tabular-nums font-mono leading-tight">
        {value}
      </p>

      {subtitle && (
        <p className="text-11 mt-1 opacity-70">{subtitle}</p>
      )}
    </div>
  )
}