"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { getPlaygroundAccount } from "@/lib/playground/database"
import { createClient } from "@/lib/supabase/server"

const entries = z.array(z.string().trim().min(1).max(72)).max(8)
const profileSchema = z.object({
  display_name: z.string().trim().min(1).max(100),
  headline: z.string().trim().min(1).max(160),
  about: z.string().trim().max(1800),
  focus_areas: entries,
  platforms: entries,
  methods: entries,
  listed: z.boolean(),
})

export type ProfileSaveState = { error?: string; saved?: boolean }

export async function saveTesterProfile(_state: ProfileSaveState, form: FormData): Promise<ProfileSaveState> {
  const account = await getPlaygroundAccount()
  if (account?.role !== "tester") return { error: "Sign in with a tester account to save your profile." }

  const text = (name: string) => String(form.get(name) ?? "")
  const list = (name: string) => [...new Set(text(name).split(",").map((item) => item.trim()).filter(Boolean))]
  const result = profileSchema.safeParse({
    display_name: text("display_name"),
    headline: text("headline"),
    about: text("about"),
    focus_areas: list("focus_areas"),
    platforms: list("platforms"),
    methods: list("methods"),
    listed: form.get("listed") === "on",
  })
  if (!result.success) return { error: "Check the field lengths. Each list can contain up to eight entries of 72 characters." }
  if (result.data.listed && !result.data.about) return { error: "Add a short introduction before showing your profile to founders." }

  const client = await createClient()
  const { data, error } = await client.from("playground_tester_profiles")
    .update(result.data).eq("owner_id", account.id).select("id").maybeSingle<{ id: string }>()
  if (error || !data) return { error: "Your profile was not saved. Try again." }

  revalidatePath("/tester")
  revalidatePath("/founder")
  revalidatePath("/founder/testers")
  revalidatePath("/founder/testers/" + data.id)
  return { saved: true }
}
