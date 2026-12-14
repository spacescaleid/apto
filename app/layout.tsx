import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { ToastProvider } from "@/components/ui"
import { QueryProvider } from "@/components/providers/QueryProvider"
import { DemoSandbox } from "@/components/demo/DemoSandbox"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Apto - Aplikasi Toko",
  description: "Kasir & Manajemen Stok untuk UMKM",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1E40AF",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans">
        <QueryProvider>
          <DemoSandbox />
          {children}
          <ToastProvider />
        </QueryProvider>
      </body>
    </html>
  )
}