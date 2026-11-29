"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Eye, EyeOff, Flag, ScanSearch } from "lucide-react"
import { workspaceHome, type Workspace } from "@/lib/playground/routes"
import { PlaygroundBrand } from "./brand"
import styles from "./auth-preview.module.css"

const workspaceOptions = [
  { role: "founder", label: "Founder", icon: Flag },
  { role: "tester", label: "Tester", icon: ScanSearch },
] as const

const validationHeadlines = {
  founder: ["Validate your product", "with real feedback."],
  tester: ["Test real products.", "Share what you find."],
} as const

export function AuthPreview({ mode, initialWorkspace, returnPath }: {
  mode: "signin" | "signup"
  initialWorkspace: Workspace
  returnPath: string | null
}) {
  const router = useRouter()
  const signup = mode === "signup"
  const [workspace, setWorkspace] = useState(initialWorkspace)
  const [visiblePassword, setVisiblePassword] = useState(false)
  const [notice, setNotice] = useState("")
  const [headline, closingLine] = validationHeadlines[workspace]
  const homeHref = workspaceHome[workspace]
  const otherMode = new URLSearchParams({ mode: signup ? "signin" : "signup", workspace })
  if (workspace === initialWorkspace && returnPath) otherMode.set("next", returnPath)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    event.currentTarget.reset()
    router.push("/founder")
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <Link href={homeHref} className={styles.back}><ArrowLeft size={16} aria-hidden="true" /> Back to workspace</Link>
        <div className={styles.card}>
          <div className={styles.art}>
            <p>{headline}<br />{closingLine}</p>
          </div>
          <section className={styles.content} aria-labelledby="auth-title">
            <div className={styles.identity}><PlaygroundBrand href={homeHref} /></div>
            <h1 id="auth-title">{signup ? "Create your account" : "Welcome back"}</h1>
            <p className={styles.description}>Use a sample email and password to enter the founder demo.</p>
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
            <form className={styles.form} onSubmit={submit}>
              {signup && <label htmlFor="auth-name">Full name<input id="auth-name" type="text" autoComplete="name" placeholder="Your name" required /></label>}
              <label htmlFor="auth-email">Email<input id="auth-email" type="email" autoComplete="username" placeholder="you@example.com" required /></label>
              <label htmlFor="auth-password">Password</label>
              <div className={styles.password}>
                <input id="auth-password" type={visiblePassword ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} placeholder={signup ? "Choose a password" : "Enter your password"} required />
                <button type="button" aria-label={visiblePassword ? "Hide password" : "Show password"} onClick={() => setVisiblePassword(!visiblePassword)}>
                  {visiblePassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <button type="submit" className={styles.primary}>{signup ? "Open founder demo" : "Sign in"}</button>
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
            <p className={styles.switch}>{signup ? "Already have an account?" : "New to Playground?"} <Link href={`/login?${otherMode}`} scroll={false}>{signup ? "Sign in" : "Sign up"}</Link></p>
            <p className={styles.notice} role="status">{notice}</p>
          </section>
        </div>
      </div>
    </main>
  )
}
