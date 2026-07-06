"use client"

import { useEffect, useState } from "react"

/**
 * Hook untuk deteksi media query
 * Contoh: const isTablet = useMediaQuery("(min-width: 768px)")
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(query)
    setMatches(media.matches)

    const handler = (e: MediaQueryListEvent) => setMatches(e.matches)
    media.addEventListener("change", handler)

    return () => media.removeEventListener("change", handler)
  }, [query])

  return matches
}

// Helper hooks
export function useIsMobile() {
  return !useMediaQuery("(min-width: 768px)")
}

export function useIsTablet() {
  return useMediaQuery("(min-width: 768px) and (max-width: 1023px)")
}

export function useIsDesktop() {
  return useMediaQuery("(min-width: 1024px)")
}
