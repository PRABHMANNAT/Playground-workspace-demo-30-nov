import "server-only"
import { cache } from "react"
import { getSessionUser } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import type { Workspace } from "./routes"
import { searchTerms, type DirectoryTester } from "./testers"

const testerColumns = "id, display_name, headline, about, focus_areas, platforms, methods, listed"
const studyColumns = "id, title, task, audience, status"
export const directoryPageSize = 24

export type TesterRecord = {
  id: string
  display_name: string
  headline: string
  about: string
  focus_areas: string[]
  platforms: string[]
  methods: string[]
  listed: boolean
}

export type Study = {
  id: string
  title: string
  task: string
  audience: string
  status: "draft" | "open" | "closed"
}

export const getPlaygroundAccount = cache(async () => {
  const user = await getSessionUser()
  if (!user) return null
  const client = await createClient()
  const { data, error } = await client
    .from("playground_accounts")
    .select("id, role")
    .eq("id", user.id)
    .maybeSingle<{ id: string; role: Workspace }>()
  if (error?.code === "42P01" || error?.code === "PGRST205") return null
  if (error) throw new Error("Your Playground account could not be loaded.")
  return data
})

function toDirectoryTester(record: TesterRecord): DirectoryTester {
  return {
    id: record.id,
    name: record.display_name,
    headline: record.headline,
    about: record.about,
    focus: record.focus_areas,
    platforms: record.platforms,
    methods: record.methods,
  }
}

export async function searchPublishedTesters(query: string, page: number) {
  const client = await createClient()
  let request = client.from("playground_tester_profiles").select(testerColumns).eq("listed", true)
  const terms = [...new Set(searchTerms(query))].slice(0, 16)
  if (terms.length) request = request.textSearch("search_document", terms.join(" | "), { config: "simple" })
  const start = (page - 1) * directoryPageSize
  const { data, error } = await request.order("updated_at", { ascending: false }).order("id").range(start, start + directoryPageSize)
  if (error) throw new Error("The tester directory could not be loaded. Try again.")
  const items = (data ?? []) as TesterRecord[]
  return { testers: items.slice(0, directoryPageSize).map(toDirectoryTester), hasMore: items.length > directoryPageSize }
}

export async function getPublishedTester(id: string) {
  const client = await createClient()
  const { data, error } = await client.from("playground_tester_profiles")
    .select(testerColumns).eq("id", id).eq("listed", true).maybeSingle<TesterRecord>()
  if (error) throw new Error("This tester profile could not be loaded.")
  return data ? toDirectoryTester(data) : null
}

export async function getOwnedTesterProfile(ownerId: string) {
  const client = await createClient()
  const { data, error } = await client.from("playground_tester_profiles")
    .select(testerColumns).eq("owner_id", ownerId).maybeSingle<TesterRecord>()
  if (error) throw new Error("Your tester profile could not be loaded.")
  return data
}

export async function listStudies(account: { id: string; role: Workspace }) {
  const client = await createClient()
  let request = client.from("playground_studies").select(studyColumns)
  request = account.role === "founder" ? request.eq("founder_id", account.id) : request.eq("status", "open")
  const { data, error } = await request.order("updated_at", { ascending: false }).limit(50)
  if (error) throw new Error("Studies could not be loaded. Try again.")
  return (data ?? []) as Study[]
}
