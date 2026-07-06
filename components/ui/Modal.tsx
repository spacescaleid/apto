"use client"

import { useEffect, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/useMediaQuery"

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  size?: "sm" | "md" | "lg"
  showCloseButton?: boolean
  closeOnBackdrop?: boolean
}

const sizeClasses = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
}

export function Modal({
  open,
  onClose,
  title,
  children,
  size = "md",
  showCloseButton = true,
  closeOnBackdrop = true,
}: ModalProps) {
  const isMobile = useIsMobile()

  // Handle ESC key & body scroll lock
  useEffect(() => {
    if (!open) return

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }

    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", handleEsc)

    return () => {
      document.body.style.overflow = ""
      document.removeEventListener("keydown", handleEsc)
    }
  }, [open, onClose])

  if (!open) return null

  // SSR safety
  if (typeof window === "undefined") return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={closeOnBackdrop ? onClose : undefined}
      />

      {/* Modal Content */}
      <div
        className={cn(
          "relative bg-white w-full",
          "shadow-xl",
          isMobile
            ? "rounded-t-2xl max-h-[90vh] animate-slide-up"
            : cn("rounded-2xl mx-4 animate-fade-in", sizeClasses[size]),
          "overflow-hidden flex flex-col"
        )}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between p-4 border-b border-pos-gray-200 shrink-0">
            {title ? (
              <h2
                id="modal-title"
                className="text-lg font-semibold text-pos-gray-900"
              >
                {title}
              </h2>
            ) : (
              <div />
            )}

            {showCloseButton && (
              <button
                onClick={onClose}
                className="w-11 h-11 -mr-2 rounded-lg hover:bg-pos-gray-100 flex items-center justify-center text-pos-gray-500 transition-colors"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>,
    document.body
  )
}

// Sub-components untuk struktur konten
export function ModalBody({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return <div className={cn("p-4", className)}>{children}</div>
}

export function ModalFooter({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-2 p-4 border-t border-pos-gray-200 shrink-0",
        className
      )}
    >
      {children}
    </div>
  )
}
