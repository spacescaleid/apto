import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-secret-ganti-ini-minimum-32-chars"
)

const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/locked",
  "/expired",
  "/preview",
  "/admin/login",
]

const PUBLIC_API_PATHS = [
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/register",
  "/api/auth/request-register-otp",
  "/api/auth/verify-register-otp",
  "/api/admin/login",
  "/api/admin/request-otp",
  "/api/admin/verify-otp",
  "/api/device/heartbeat",
  "/api/internal",
  "/api/wa/laporan-harian",
  "/api/cron",
]

const ADMIN_PATHS = ["/admin", "/api/admin"]

const EXPIRED_ALLOWED_PATHS = [
  "/api/license/activate",
  "/api/auth/logout",
  "/expired",
]

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (
    PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))
  ) {
    return NextResponse.next()
  }

  if (PUBLIC_API_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/icons") ||
    pathname === "/manifest.json" ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next()
  }

  if (ADMIN_PATHS.some((p) => pathname.startsWith(p))) {
    const adminToken = request.cookies.get("apto-admin-session")?.value

    if (!adminToken) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      }
      return NextResponse.redirect(new URL("/admin/login", request.url))
    }

    try {
      await jwtVerify(adminToken, JWT_SECRET)
      return NextResponse.next()
    } catch {
      const response = pathname.startsWith("/api/")
        ? NextResponse.json({ error: "Session expired" }, { status: 401 })
        : NextResponse.redirect(new URL("/admin/login", request.url))
      response.cookies.delete("apto-admin-session")
      return response
    }
  }

  const token = request.cookies.get("apto-session")?.value

  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    return NextResponse.redirect(new URL("/login", request.url))
  }

  let payload
  try {
    const result = await jwtVerify(token, JWT_SECRET)
    payload = result.payload as { tokoId?: string; userId?: string }
  } catch {
    const response = pathname.startsWith("/api/")
      ? NextResponse.json({ error: "Session expired" }, { status: 401 })
      : NextResponse.redirect(new URL("/login", request.url))

    response.cookies.delete("apto-session")
    return response
  }

  if (payload.tokoId) {
    try {
      const url = new URL(
        `/api/internal/lock-check?tokoId=${payload.tokoId}`,
        request.url
      )
      const res = await fetch(url, {
        headers: {
          "x-internal-key": process.env.INTERNAL_API_KEY || "",
        },
      })

      if (res.ok) {
        const data = await res.json()

        if (!data.allowed) {
          const isAllowed = EXPIRED_ALLOWED_PATHS.some(
            (p) => pathname === p || pathname.startsWith(p + "/")
          )

          if (!isAllowed) {
            if (pathname.startsWith("/api/")) {
              return NextResponse.json(
                { error: "License expired", reason: data.reason },
                { status: 402 }
              )
            }
            return NextResponse.redirect(new URL("/expired", request.url))
          }
        }
      }
    } catch (err) {
      console.error("License check error:", err)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}