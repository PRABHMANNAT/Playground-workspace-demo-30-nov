"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Eye, EyeOff, Flag, ScanSearch } from "lucide-react"
import { signInToPlayground } from "@/app/login/actions"
import { workspaceHome, type Workspace } from "@/lib/playground/routes"
import { PlaygroundBrand } from "./brand"
import styles from "./auth-preview.module.css"

const workspaceOptions = [
  { role: "founder", label: "Founder", icon: Flag },
  { role: "tester", label: "Tester", icon: ScanSearch },
] as const

const validationHeadlines = {
  founder: "Validate your product.",
  tester: "Test and share feedback.",
} as const

export function AuthPreview({ mode, initialWorkspace, returnPath, signedInWorkspace }: {
  mode: "signin" | "signup"
  initialWorkspace: Workspace
  returnPath: string | null
  signedInWorkspace?: Workspace
}) {
  const signup = mode === "signup"
  const [state, submit, pending] = useActionState(signInToPlayground, { error: "" })
  const [workspace, setWorkspace] = useState(initialWorkspace)
  const [visiblePassword, setVisiblePassword] = useState(false)
  const [notice, setNotice] = useState("")
  const destination = (workspace === initialWorkspace && returnPath) || workspaceHome[workspace]
  const otherMode = new URLSearchParams({ mode: signup ? "signin" : "signup", workspace })
  if (workspace === initialWorkspace && returnPath) otherMode.set("next", returnPath)

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        {signedInWorkspace && <Link href={workspaceHome[signedInWorkspace]} className={styles.back}><ArrowLeft size={16} aria-hidden="true" /> Back to workspace</Link>}
        <div className={styles.card}>
          <div className={styles.art}>
            <p>{validationHeadlines[workspace]}</p>
          </div>
          <section className={styles.content} aria-labelledby="auth-title">
            <div className={styles.identity}><PlaygroundBrand href="/" /></div>
            <h1 id="auth-title">{signup ? "Try the demo" : "Sign in"}</h1>
            <p className={styles.description}>Use demo credentials.</p>
            <fieldset className={styles.workspace}>
              <legend className="sr-only">Workspace</legend>
              <div className={styles.workspaceOptions}>
                {workspaceOptions.map(({ role, label, icon: Icon }) => (
                  <label key={role}>
                    <input className="sr-only" type="radio" name="workspace" value={role} checked={workspace === role} onChange={() => setWorkspace(role)} />
                    <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <form className={styles.form} action={submit} aria-busy={pending}>
              <input type="hidden" name="next" value={destination} />
              <label htmlFor="auth-email">Email<input id="auth-email" name="email" type="email" autoComplete="username" placeholder="you@example.com" maxLength={254} required /></label>
              <label htmlFor="auth-password">Password</label>
              <div className={styles.password}>
                <input id="auth-password" name="password" type={visiblePassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" maxLength={200} required />
                <button type="button" aria-label={visiblePassword ? "Hide password" : "Show password"} onClick={() => setVisiblePassword(!visiblePassword)}>
                  {visiblePassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {state.error && <p className={styles.error} role="alert">{state.error}</p>}
              <button type="submit" className={styles.primary} disabled={pending}>{pending ? "Signing in…" : signup ? "Open demo" : "Sign in"}</button>
            </form>
            <div className={styles.divider}><span>or</span></div>
            <button className={styles.google} type="button" onClick={() => setNotice("Google sign-in is not connected in this preview.")}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
                <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
                <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.6l-6.6-5a12 12 0 0 1-6.9 1.9c-5.3 0-9.8-3.6-11.4-8.4H5.8v5.1A20 20 0 0 0 24 44Z" />
                <path fill="#FBBC05" d="M12.6 27.9a12 12 0 0 1 0-7.8V15H5.8a20 20 0 0 0 0 18l6.8-5.1Z" />
                <path fill="#EA4335" d="M24 11.7c3 0 5.7 1 7.8 3l5.9-5.9A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.1c1.6-4.8 6.1-8.4 11.4-8.4Z" />
              </svg>
              {signup ? "Sign up with Google" : "Sign in with Google"}
            </button>
            <p className={styles.switch}>{signup ? "Already have an account?" : "New to Playground?"} <Link href={`/login?${otherMode}`} scroll={false}>{signup ? "Sign in" : "Try the demo"}</Link></p>
            <p className={styles.notice} role="status">{notice}</p>
          </section>
        </div>
      </div>
    </main>
  )
}
