"use client"

import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { handleDemoRequest } from "@/lib/demo/handler"
import { DEMO_EVENT, isDemoMode } from "@/lib/demo/store"

// Memasang intersepsi fetch. Intersepsi dipasang untuk semua sesi, tetapi
// setiap request memeriksa ulang cookie demo. Ini penting karena login terjadi
// di halaman /login sementara layout root tidak remount, sehingga cookie baru
// harus terbaca setelah navigasi.
export function DemoSandbox() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const fetchAsli = window.fetch.bind(window)

    const fetchDemo: typeof fetch = async (input, init) => {
      if (!isDemoMode()) return fetchAsli(input, init)

      const dijawab = await handleDemoRequest(input, init, fetchAsli)
      if (dijawab) return dijawab

      return fetchAsli(input, init)
    }

    window.fetch = fetchDemo

    const onChanged = () => {
      queryClient.invalidateQueries()
    }
    window.addEventListener(DEMO_EVENT, onChanged)

    return () => {
      window.fetch = fetchAsli
      window.removeEventListener(DEMO_EVENT, onChanged)
    }
  }, [queryClient])

  return null
}
