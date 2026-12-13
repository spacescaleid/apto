import { RegisterForm } from "@/components/auth/RegisterForm"
import { getSession } from "@/lib/auth"
import { isRegistrationOpen } from "@/lib/features"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function RegisterPage() {
  const session = await getSession()
  if (session) redirect("/kasir")

  if (!isRegistrationOpen()) {
    return (
      <div className="min-h-screen bg-pos-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-pos-primary-800 mb-2">
              Apto
            </h1>
            <p className="text-sm text-pos-gray-500">Aplikasi Kasir & Stok</p>
          </div>

          <div className="bg-white rounded-2xl border border-pos-gray-200 p-6 shadow-sm text-center">
            <h2 className="text-lg font-semibold text-pos-gray-900 mb-2">
              Pendaftaran Ditutup
            </h2>
            <p className="text-sm text-pos-gray-500">
              Ini adalah versi demo untuk showcase. Pendaftaran toko baru
              tidak dibuka untuk publik.
            </p>
            <Link
              href="/login"
              className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-pos-primary-800 text-white text-sm font-semibold hover:bg-pos-primary-700 transition-colors"
            >
              Kembali ke login
            </Link>
          </div>

          <p className="text-center mt-6 text-11 text-pos-gray-400">
            Ingin mencoba? gunakan akun contoh di halaman login.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-pos-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-pos-primary-800 mb-2">
            Apto
          </h1>
          <p className="text-sm text-pos-gray-500">
            Daftar untuk mulai coba gratis 30 hari
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-pos-gray-200 p-6 shadow-sm">
          <div className="text-center mb-6">
            <h2 className="text-lg font-semibold text-pos-gray-900 mb-1">
              Daftar Toko Baru
            </h2>
            <p className="text-sm text-pos-gray-500">
              Gratis, tidak perlu kartu kredit
            </p>
          </div>

          <RegisterForm />
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-pos-gray-600">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="text-pos-primary-800 font-semibold hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}