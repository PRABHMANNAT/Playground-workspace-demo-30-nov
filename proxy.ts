import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { getRole, homePathForRole } from "@/lib/auth"
import { previewSessionCookie, previewWorkspace } from "@/lib/playground/preview-session"
import { isPlaygroundWorkspacePath, safeReturnPath, signInHref, workspaceForPath } from "@/lib/playground/routes"
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/config"

const LEGACY_LOGIN_PATH = "/student/login"

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isWorkspace = isPlaygroundWorkspacePath(path)
  const isLoginPage = path === LEGACY_LOGIN_PATH
  const isStudentArea = /^\/student(?:\/|$)/.test(path) && !isLoginPage
  const isRecruiterArea = /^\/recruiter(?:\/|$)/.test(path)
  const isLegacyTool = /^\/(analyse-profile|candidates|chat|compare|interview-pack|interviews|job|job-brief|pm|results|settings\/legacy)(?:\/|$)/.test(path)
  if (!isWorkspace && !isLoginPage && !isStudentArea && !isRecruiterArea && !isLegacyTool) return NextResponse.next()

  const destination = signInHref(workspaceForPath(path), path + request.nextUrl.search)
  const demoRole = previewWorkspace(request.cookies.get(previewSessionCookie)?.value)
  if (isWorkspace && demoRole) {
    return demoRole === workspaceForPath(path)
      ? NextResponse.next()
      : NextResponse.redirect(new URL(destination, request.url))
  }
  if (!isSupabaseConfigured()) {
    return isLoginPage ? NextResponse.next() : NextResponse.redirect(new URL(destination, request.url))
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
  if (!user && !isLoginPage) return redirectWithCookies(destination)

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
