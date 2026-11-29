import "server-only"
import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies, headers } from "next/headers"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { demoAccounts, demoPassword } from "./demo-accounts"
import { type Workspace } from "./routes"

const cookieName = "playground_local_session"
const sessionSeconds = 6 * 60 * 60

async function enabledSecret() {
  const secret = process.env.PLAYGROUND_LOCAL_DEMO_SECRET
  if (process.env.NODE_ENV !== "development" || isSupabaseConfigured() || !secret || secret.length < 32) return null
  const host = (await headers()).get("host") ?? ""
  return /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host) ? secret : null
}

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url")
}

function equal(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function isLocalDemoEnabled() {
  return Boolean(await enabledSecret())
}

export async function createLocalDemoSession(email: string, password: string) {
  const secret = await enabledSecret()
  if (!secret || !equal(password, demoPassword)) return null
  const matchingAccount = Object.entries(demoAccounts).find(([, account]) => account === email.toLowerCase())
  if (!matchingAccount) return null
  const role = matchingAccount[0] as Workspace
  const expires = Math.floor(Date.now() / 1000) + sessionSeconds
  const payload = `${role}.${expires}`
  const store = await cookies()
  store.set(cookieName, `${payload}.${signature(payload, secret)}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: sessionSeconds,
  })
  return role
}

export async function getLocalDemoSession() {
  const secret = await enabledSecret()
  if (!secret) return null
  const token = (await cookies()).get(cookieName)?.value ?? ""
  const [role, expiry, mac, extra] = token.split(".")
  if (extra || (role !== "founder" && role !== "tester") || !expiry || !mac) return null
  if (!/^\d{10}$/.test(expiry) || Number(expiry) <= Date.now() / 1000) return null
  if (!equal(mac, signature(`${role}.${expiry}`, secret))) return null
  return { kind: "demo" as const, role, email: demoAccounts[role] }
}

export async function clearLocalDemoSession() {
  if (await enabledSecret()) (await cookies()).delete(cookieName)
}
