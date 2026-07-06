import { redirect } from "next/navigation"
import { LoginForm } from "@/components/auth/LoginForm"
import { getSession } from "@/lib/auth"
import Link from "next/link"

export default async function LoginPage() {
  const session = await getSession()
  if (session) redirect("/kasir")

  return (
    <div className="min-h-screen bg-pos-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-pos-primary-800 mb-2">
            Apto
          </h1>
          <p className="text-sm text-pos-gray-500">Aplikasi Kasir & Stok</p>
        </div>

        <div className="bg-white rounded-2xl border border-pos-gray-200 p-6 shadow-sm">
          <div className="text-center mb-6">
            <h2 className="text-lg font-semibold text-pos-gray-900 mb-1">
              Masuk ke Toko Anda
            </h2>
            <p className="text-sm text-pos-gray-500">
              Gunakan nomor WhatsApp & PIN
            </p>
          </div>

          <LoginForm />
        </div>

        <div className="text-center mt-6 space-y-3">
          <p className="text-sm text-pos-gray-600">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="text-pos-primary-800 font-semibold hover:underline"
            >
              Daftar gratis
            </Link>
          </p>
          <p className="text-11 text-pos-gray-400">
            Trial 30 hari · Tanpa kartu kredit
          </p>
        </div>
      </div>
    </div>
  )
}