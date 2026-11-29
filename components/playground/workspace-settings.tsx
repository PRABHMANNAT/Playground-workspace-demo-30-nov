import { LogOut } from "lucide-react"
import { signOutOfPlayground } from "@/app/login/actions"
import { getWorkspaceSession } from "@/lib/playground/session"
import { AppearanceSettings } from "./appearance-settings"

export async function WorkspaceSettings() {
  const session = await getWorkspaceSession()

  return (
    <div className="pg-settings">
      <header className="pg-page-heading">
        <h1>Settings</h1>
        <p>Choose how Playground looks on this device.</p>
      </header>
      {session && <section className="pg-settings-panel" id="account" aria-labelledby="account-title">
        <div><h2 id="account-title">Account</h2><p>{session.email}</p></div>
        <form action={signOutOfPlayground}>
          <button className="pg-button pg-button-secondary" type="submit">Sign out <LogOut size={16} aria-hidden="true" /></button>
        </form>
      </section>}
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
