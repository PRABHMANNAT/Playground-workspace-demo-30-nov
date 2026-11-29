import Link from "next/link"
import { ArrowRight, LogOut } from "lucide-react"
import { redirect } from "next/navigation"
import { clearLocalDemoSession } from "@/lib/playground/local-demo"
import { getWorkspaceSession } from "@/lib/playground/session"
import { signInHref, type Workspace } from "@/lib/playground/routes"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"
import { AppearanceSettings } from "./appearance-settings"

async function signOut() {
  "use server"

  await clearLocalDemoSession()
  if (isSupabaseConfigured()) {
    const client = await createClient()
    const { error } = await client.auth.signOut({ scope: "local" })
    if (error) throw new Error("Could not sign out. Please try again.")
  }
  redirect("/login")
}

export async function WorkspaceSettings({ workspace }: { workspace: Workspace }) {
  const session = await getWorkspaceSession()
  const currentSettings = workspace === "tester" ? "/tester/settings" : "/settings"

  return (
    <div className="pg-settings">
      <header className="pg-page-heading">
        <h1>Settings</h1>
        <p>Manage your sign-in and how Playground looks on this device.</p>
      </header>
      <section className="pg-settings-panel" id="account" aria-labelledby="account-title">
        <div>
          <h2 id="account-title">Account</h2>
          <p>{session ? session.email ?? "Signed in" : "Sign in to access your account."}</p>
          {session?.kind === "demo" && <p className="pg-fine">Local demo session</p>}
        </div>
        {session ? (
          <form action={signOut}>
            <button className="pg-button pg-button-secondary" type="submit">Sign out <LogOut size={16} aria-hidden="true" /></button>
          </form>
        ) : (
          <Link className="pg-button pg-button-secondary" href={signInHref(workspace, currentSettings)}>
            Sign in <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </section>
      <section className="pg-settings-panel" aria-labelledby="appearance-title">
        <div>
          <h2 id="appearance-title">Appearance</h2>
          <p>Choose your preferred theme.</p>
        </div>
        <AppearanceSettings />
      </section>
    </div>
  )
}
