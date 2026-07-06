"use client"

import { cn } from "@/lib/utils"

interface PinInputProps {
  length?: number
  value: string
  error?: boolean
}

export function PinInput({ length = 6, value, error = false }: PinInputProps) {
  return (
    <div
      className={cn(
        "flex justify-center gap-3",
        error && "animate-shake"
      )}
      role="group"
      aria-label="PIN Input"
    >
      {Array.from({ length }).map((_, i) => {
        const isFilled = i < value.length

        return (
          <div
            key={i}
            className={cn(
              "w-3.5 h-3.5 rounded-full transition-all duration-200",
              isFilled
                ? error
                  ? "bg-pos-red-600 scale-110"
                  : "bg-pos-primary-800 scale-110"
                : "bg-pos-gray-300"
            )}
          />
        )
      })}
    </div>
  )
}
