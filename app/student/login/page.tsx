import { redirect } from "next/navigation"
import { firstParam, safeReturnPath, signInHref, workspaceForPath } from "@/lib/playground/routes"

export default async function LegacyLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>
}) {
  const search = await searchParams
  const next = safeReturnPath(firstParam(search.next))
  const error = firstParam(search.error)
  const href = signInHref(next ? workspaceForPath(next) : "tester", next ?? undefined)
  redirect(error ? href + "&error=" + encodeURIComponent(error) : href)
}
