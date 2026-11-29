"use server"

import { redirect } from "next/navigation"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export async function signOutOfPlayground() {
  if (isSupabaseConfigured()) {
    const client = await createClient()
    const { error } = await client.auth.signOut({ scope: "local" })
    if (error) throw new Error("Could not sign out. Try again.")
  }
  redirect("/")
}
