"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { getPlaygroundAccount } from "@/lib/playground/database"
import { createClient } from "@/lib/supabase/server"

const studySchema = z.object({
  title: z.string().trim().min(1).max(120),
  task: z.string().trim().min(1).max(1800),
  audience: z.string().trim().min(1).max(240),
})

export type StudyState = { error?: string; saved?: boolean }

export async function createStudy(_state: StudyState, form: FormData): Promise<StudyState> {
  const account = await getPlaygroundAccount()
  if (account?.role !== "founder") return { error: "Sign in with a founder account to create a study." }
  const parsed = studySchema.safeParse({
    title: form.get("title"), task: form.get("task"), audience: form.get("audience"),
  })
  if (!parsed.success) return { error: "Enter a name, task, and audience within the field limits." }
  const client = await createClient()
  const { error } = await client.from("playground_studies").insert({ founder_id: account.id, ...parsed.data })
  if (error) return { error: "The draft could not be saved. Try again." }
  revalidatePath("/founder/studies")
  return { saved: true }
}

export async function changeStudyStatus(_state: StudyState, form: FormData): Promise<StudyState> {
  const account = await getPlaygroundAccount()
  if (account?.role !== "founder") return { error: "Sign in with a founder account to manage a study." }
  const id = z.string().uuid().safeParse(form.get("id"))
  const status = form.get("status")
  if (!id.success || (status !== "open" && status !== "closed")) return { error: "Select a valid study action." }
  const client = await createClient()
  const { data, error } = await client.from("playground_studies").update({ status })
    .eq("id", id.data).eq("founder_id", account.id).eq("status", status === "open" ? "draft" : "open")
    .select("id").maybeSingle()
  if (error || !data) return { error: "The study status could not be changed. Reload and try again." }
  revalidatePath("/founder/studies")
  revalidatePath("/tester/opportunities")
  return { saved: true }
}
