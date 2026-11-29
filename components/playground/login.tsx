"use client"

import { useActionState, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react"
import { signInToLocalDemo } from "@/app/login/actions"
import { createClient } from "@/lib/supabase/client"
import { demoAccounts, demoPassword } from "@/lib/playground/demo-accounts"
import { workspaceHome, type Workspace } from "@/lib/playground/routes"
import { PlaygroundBrand } from "./brand"
import { ThemeButton } from "./workspace-shell"

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
      <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.6l-6.6-5a12 12 0 0 1-6.9 1.9c-5.3 0-9.8-3.6-11.4-8.4H5.8v5.1A20 20 0 0 0 24 44Z" />
      <path fill="#FBBC05" d="M12.6 27.9a12 12 0 0 1 0-7.8V15H5.8a20 20 0 0 0 0 18l6.8-5.1Z" />
      <path fill="#EA4335" d="M24 11.7c3 0 5.7 1 7.8 3l5.9-5.9A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.1c1.6-4.8 6.1-8.4 11.4-8.4Z" />
    </svg>
  )
}

function GoogleSignIn({ onClick, busy = false, pending = false }: {
  onClick?: () => void
  busy?: boolean
  pending?: boolean
}) {
  return (
    <div className="pg-google-entry">
      <button
        className="pg-button pg-google-button"
        type="button"
        onClick={onClick}
        disabled={!onClick || busy}
        aria-busy={pending}
        aria-describedby={onClick ? undefined : "google-sign-in-note"}
      >
        {pending ? <LoaderCircle size={18} className="pg-spinner" aria-hidden="true" /> : <GoogleIcon />}
        {pending ? "Connecting to Google…" : "Sign in with Google"}
      </button>
      {!onClick && <p className="pg-fine" id="google-sign-in-note">Google sign-in requires a connected Supabase project.</p>}
    </div>
  )
}

function EmailDivider() {
  return <p className="pg-login-divider"><span>or use email</span></p>
}

type LoginProps = {
  configured: boolean
  localDemo: boolean
  initialWorkspace: Workspace
  returnPath: string | null
  callbackFailed: boolean
}

export function PlaygroundLogin({ configured, localDemo, initialWorkspace, returnPath, callbackFailed }: LoginProps) {
  const [workspace, setWorkspace] = useState(initialWorkspace)
  const destination = (workspace === initialWorkspace && returnPath) || workspaceHome[workspace]

  return (
    <div className="pg-app pg-login">
      <header className="pg-header">
        <div className="pg-wrap pg-login-header">
          <PlaygroundBrand href={workspaceHome[workspace]} />
          <div className="pg-login-nav">
            <Link href={workspaceHome[workspace]} className="pg-text-link pg-login-back" aria-label="Back to workspace">
              <ArrowLeft size={16} aria-hidden="true" /> Workspace
            </Link>
            <ThemeButton />
          </div>
        </div>
      </header>
      <main className="pg-wrap pg-login-main">
        <div className="pg-login-content">
          <h1>Sign in to Playground</h1>
          <p className="pg-lead">{localDemo ? "Choose a workspace to try the local demo." : "Choose the workspace you want to open."}</p>
          <fieldset className="pg-role-fieldset">
            <legend>Workspace</legend>
            <div className="pg-role-options">
              {(["founder", "tester"] as const).map((role) => (
                <label key={role} className="pg-role-option">
                  <input type="radio" name="workspace" value={role} checked={workspace === role} onChange={() => setWorkspace(role)} />
                  {role === "founder" ? "Founder" : "Tester"}
                </label>
              ))}
            </div>
          </fieldset>

          {configured ? <SupabaseLogin workspace={workspace} destination={destination} callbackFailed={callbackFailed} /> : (
            <>
              <GoogleSignIn />
              {localDemo ? (
                <>
                  <EmailDivider />
                  <DemoLogin key={workspace} workspace={workspace} destination={destination} />
                </>
              ) : (
                <p className="pg-form-message">You can still explore the workspace.</p>
              )}
            </>
          )}
        </div>

        <aside className="pg-login-landscape" aria-hidden="true">
          <div className="pg-login-landscape-copy">
            <p>See how people use your product.</p>
            <p>Find where they get stuck before you ship.</p>
          </div>
          <div className="pg-login-landscape-image">
            <Image
              src="/playground/sign-in-landscape.webp"
              alt=""
              fill
              sizes="(max-width: 760px) 100vw, 640px"
              loading="eager"
            />
          </div>
        </aside>
      </main>
    </div>
  )
}

function DemoLogin({ workspace, destination }: { workspace: Workspace; destination: string }) {
  const [state, submit, pending] = useActionState(signInToLocalDemo, { error: "" })
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  return (
    <form action={submit} className="pg-form" aria-busy={pending}>
      <input type="hidden" name="next" value={destination} />
      <label>Email<input name="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} maxLength={200} required /></label>
      {state.error && <p className="pg-form-error" role="alert">{state.error}</p>}
      <div className="pg-form-actions">
        <button className="pg-button pg-primary" type="submit" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"} {pending ? <LoaderCircle size={17} className="pg-spinner" aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
        </button>
        <button className="pg-text-link" type="button" disabled={pending} onClick={() => {
          setEmail(demoAccounts[workspace])
          setPassword(demoPassword)
        }}>Use demo credentials</button>
      </div>
    </form>
  )
}

function SupabaseLogin({ workspace, destination, callbackFailed }: {
  workspace: Workspace; destination: string; callbackFailed: boolean
}) {
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState<"google" | "email" | null>(null)
  const [error, setError] = useState(callbackFailed ? "Sign-in could not be completed. Try again." : "")
  const [notice, setNotice] = useState("")

  function callbackUrl() {
    const url = new URL("/auth/callback", window.location.origin)
    url.searchParams.set("next", destination)
    return url.toString()
  }

  async function signInWithGoogle() {
    setBusy("google")
    setError("")
    setNotice("")
    try {
      const { error: authError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callbackUrl() },
      })
      if (authError) throw authError
    } catch (error) {
      setError(error instanceof Error ? error.message : "Google sign-in is unavailable. Try again.")
      setBusy(null)
    }
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email") ?? "").trim()
    const password = String(form.get("password") ?? "")
    setBusy("email")
    setError("")
    setNotice("")

    try {
      const client = createClient()
      if (creating) {
        const { data, error: authError } = await client.auth.signUp({
          email,
          password,
          options: {
            data: { role: workspace === "founder" ? "recruiter" : "student", full_name: String(form.get("name") ?? "").trim() },
            emailRedirectTo: callbackUrl(),
          },
        })
        if (authError) throw authError
        if (!data.session) {
          setNotice("Check your email to confirm your account.")
          setCreating(false)
          return
        }
      } else {
        const { error: authError } = await client.auth.signInWithPassword({ email, password })
        if (authError) throw authError
      }
      window.location.assign(destination)
    } catch (error) {
      setError(error instanceof Error ? error.message : "Sign-in is unavailable. Try again.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <GoogleSignIn onClick={signInWithGoogle} busy={busy !== null} pending={busy === "google"} />
      <EmailDivider />
      <form className="pg-form" onSubmit={submitEmail} key={String(creating)}>
        {creating && <label>Full name<input name="name" type="text" autoComplete="name" maxLength={100} required /></label>}
        <label>Email<input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
        <label>Password<input name="password" type="password" autoComplete={creating ? "new-password" : "current-password"} minLength={creating ? 6 : undefined} required /></label>
        {error && <p className="pg-form-error" role="alert">{error}</p>}
        {notice && <p className="pg-form-message" role="status">{notice}</p>}
        <div className="pg-form-actions">
          <button type="submit" className="pg-button pg-primary" disabled={busy !== null}>
            {busy === "email" && <LoaderCircle size={17} className="pg-spinner" aria-hidden="true" />}
            {creating ? "Create account" : "Sign in with email"}
          </button>
          <button type="button" className="pg-text-link" disabled={busy !== null} onClick={() => {
            setError("")
            setNotice("")
            setCreating(!creating)
          }}>{creating ? "Use an existing account" : "Create an account"}</button>
        </div>
      </form>
    </>
  )
}
