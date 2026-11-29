import "server-only"
import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { demoAccounts, demoPassword } from "./demo-accounts"
import { key } from "./.preview-signing-key.json"
import type { Workspace } from "./routes"

export const previewSessionCookie = "playground_preview_session"
const lifetime = 6 * 60 * 60

function sign(payload: string) {
  return createHmac("sha256", key).update(payload).digest("base64url")
}

function equal(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function previewWorkspace(token?: string): Workspace | null {
  const [role, expiry, signature, extra] = token?.split(".") ?? []
  if (extra !== undefined || (role !== "founder" && role !== "tester") ||
      !/^\d{10}$/.test(expiry ?? "") || Number(expiry) <= Date.now() / 1000 || !signature) return null
  return equal(signature, sign(`${role}.${expiry}`)) ? role : null
}

export async function startPreviewSession(email: string, password: string) {
  const role = (Object.keys(demoAccounts) as Workspace[]).find((workspace) => demoAccounts[workspace] === email.toLowerCase())
  if (!role || !equal(password, demoPassword)) return null

  const payload = `${role}.${Math.floor(Date.now() / 1000) + lifetime}`
  const jar = await cookies()
  jar.set(previewSessionCookie, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: lifetime,
  })
  return role
}

export async function getPreviewSession() {
  const jar = await cookies()
  const role = previewWorkspace(jar.get(previewSessionCookie)?.value)
  return role ? { kind: "demo" as const, role, email: demoAccounts[role] } : null
}

export async function clearPreviewSession() {
  const jar = await cookies()
  jar.delete(previewSessionCookie)
}
