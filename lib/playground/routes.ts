export type Workspace = "founder" | "tester"

export const workspaceHome = {
  founder: "/founder",
  tester: "/tester",
} as const

export const founderDemoRoutes = {
  dashboard: "/founder",
  agent: "/founder/agent",
  market: "/founder/market",
  sandbox: "/founder/sandbox",
  campaigns: "/founder/campaigns",
  pilots: "/founder/pilots",
  evidence: "/founder/evidence",
  connections: "/founder/connections",
} as const

export function isPlaygroundWorkspacePath(path: string) {
  return /^\/(founder|tester)(?:[/?#]|$)/.test(path) || /^\/settings(?:[?#]|$)/.test(path)
}

export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export function safeReturnPath(value: string | null | undefined) {
  if (!value?.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null

  const base = "https://playground.local"
  try {
    const url = new URL(value, base)
    if (url.origin !== base || url.pathname.startsWith("//")) return null
    if (["/", "/login", "/student/login"].includes(url.pathname) || url.pathname.startsWith("/auth/")) return null
    return url.pathname + url.search + url.hash
  } catch {
    return null
  }
}

export function workspaceForPath(path: string | null | undefined): Workspace {
  return path && /^\/(tester|student)(?:[/?#]|$)/.test(path) ? "tester" : "founder"
}

export function signInHref(workspace: Workspace, next?: string) {
  const params = new URLSearchParams({ workspace })
  if (next) params.set("next", next)
  return "/student/login?" + params.toString()
}

export function testerSearchHref(query = "", page = 1) {
  const params = new URLSearchParams()
  if (query) params.set("q", query)
  if (Number.isInteger(page) && page > 1 && page <= 1000) params.set("page", String(page))
  return params.size ? "/founder/testers?" + params.toString() : "/founder/testers"
}
