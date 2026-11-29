import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { getRole, homePathForRole } from "@/lib/auth"
import { safeReturnPath, signInHref } from "@/lib/playground/routes"
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/config"

const LEGACY_LOGIN_PATH = "/student/login"

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  // The founder demo and its email entry do not use a real account.
  if (path === "/founder" || path === "/login") return NextResponse.next()

  // Until Supabase keys are configured, the auth layer is a no-op so the rest
  // of the app keeps working locally.
  if (!isSupabaseConfigured()) {
    return NextResponse.next()
  }

  let response = NextResponse.next({ request })
  const { url, anonKey } = getSupabaseEnv()

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const role = getRole(user)
  const isLoginPage = path === LEGACY_LOGIN_PATH
  const isStudentArea = path.startsWith("/student/") && !isLoginPage
  const isRecruiterArea = path.startsWith("/recruiter/")

  // The Playground preview is public. Existing account data stays behind auth.
  if ((isStudentArea || isRecruiterArea) && !user) {
    const next = path + request.nextUrl.search
    return redirectWithCookies(signInHref(isStudentArea ? "tester" : "founder", next))
  }

  if (user && isStudentArea && role === "recruiter") {
    return redirectWithCookies(homePathForRole(role))
  }

  if (user && isRecruiterArea && role !== "recruiter") {
    return redirectWithCookies(homePathForRole(role))
  }

  if (user && isLoginPage) {
    return redirectWithCookies(safeReturnPath(request.nextUrl.searchParams.get("next")) ?? homePathForRole(role))
  }

  return response

  function redirectWithCookies(destination: string) {
    const redirect = NextResponse.redirect(new URL(destination, request.url))
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
    return redirect
  }
}

export const config = {
  // Run on everything except static assets and auth callback handling.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
}
