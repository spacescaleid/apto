"use client"

import { cn } from "@/lib/utils"

interface NumpadProps {
  onDigit: (digit: string) => void
  onDelete: () => void
  disabled?: boolean
}

export function Numpad({ onDigit, onDelete, disabled }: NumpadProps) {
  const digits = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["", "0", "del"],
  ]

  return (
    <div className="grid grid-cols-3 gap-3">
      {digits.flat().map((digit, i) => {
        if (digit === "") {
          return <div key={i} />
        }

        if (digit === "del") {
          return (
            <button
              key={i}
              type="button"
              onClick={onDelete}
              disabled={disabled}
              className={cn(
                "h-14 rounded-xl bg-pos-gray-100",
                "hover:bg-pos-gray-200 active:bg-pos-gray-300",
                "transition-colors no-select",
                "flex items-center justify-center",
                "text-sm font-medium text-pos-gray-700",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
              aria-label="Hapus digit terakhir"
            >
              ← Hapus
            </button>
          )
        }

        return (
          <button
            key={i}
            type="button"
            onClick={() => onDigit(digit)}
            disabled={disabled}
            className={cn(
              "h-14 rounded-xl bg-pos-gray-50",
              "hover:bg-pos-gray-100 active:bg-pos-gray-200",
              "transition-colors no-select",
              "text-xl font-semibold text-pos-gray-900",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {digit}
          </button>
        )
      })}
    </div>
  )
}
