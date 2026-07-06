"use client"

import { Toaster as SonnerToaster, toast } from "sonner"

/**
 * Provider Toast — pasang di root layout
 */
export function ToastProvider() {
  return (
    <SonnerToaster
      position="top-center"
      duration={3000}
      toastOptions={{
        className: "!rounded-xl !text-sm !font-medium",
        style: {
          padding: "12px 16px",
        },
      }}
    />
  )
}

/**
 * Wrapper toast dengan style Apto
 */
export const showToast = {
  success: (message: string) =>
    toast.success(message, {
      style: {
        background: "#15803D",
        color: "#FFFFFF",
        border: "none",
      },
    }),

  error: (message: string) =>
    toast.error(message, {
      style: {
        background: "#DC2626",
        color: "#FFFFFF",
        border: "none",
      },
    }),

  warning: (message: string) =>
    toast.warning(message, {
      style: {
        background: "#F59E0B",
        color: "#FFFFFF",
        border: "none",
      },
    }),

  info: (message: string) =>
    toast(message, {
      style: {
        background: "#1C1917",
        color: "#FFFFFF",
        border: "none",
      },
    }),
}
