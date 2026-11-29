"use client"

import { useActionState, useState } from "react"
import { saveTesterProfile } from "@/app/tester/actions"
import type { TesterRecord } from "@/lib/playground/database"

export function TesterProfileForm({ profile }: { profile: TesterRecord }) {
  const [state, submit, pending] = useActionState(saveTesterProfile, {})
  const [details, setDetails] = useState({
    display_name: profile.display_name,
    headline: profile.headline,
    about: profile.about,
    focus_areas: profile.focus_areas.join(", "),
    platforms: profile.platforms.join(", "),
    methods: profile.methods.join(", "),
  })
  const [listed, setListed] = useState(profile.listed)

  function field(name: keyof typeof details) {
    return {
      name,
      value: details[name],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setDetails((previous) => ({ ...previous, [name]: event.target.value }))
      },
    }
  }

  return (
    <form action={submit} className="pg-form pg-editor" aria-busy={pending}>
      <label>Display name<input {...field("display_name")} required maxLength={100} /></label>
      <label>Headline<input {...field("headline")} required maxLength={160} /></label>
      <label>About your testing<textarea {...field("about")} rows={4} maxLength={1800} /></label>
      <p className="pg-fine" id="profile-list-hint">Separate entries with commas.</p>
      <label>Testing focus<input {...field("focus_areas")} maxLength={592} aria-describedby="profile-list-hint" /></label>
      <label>Platforms<input {...field("platforms")} maxLength={592} aria-describedby="profile-list-hint" /></label>
      <label>Methods<input {...field("methods")} maxLength={592} aria-describedby="profile-list-hint" /></label>
      <label className="pg-check">
        <input type="checkbox" name="listed" checked={listed} onChange={(event) => setListed(event.target.checked)} />
        <span>Show my profile to founders<span>Only the profile details above appear in the directory.</span></span>
      </label>
      {state.error && <p className="pg-form-error" role="alert">{state.error}</p>}
      {state.saved && <p className="pg-form-message" role="status">Profile saved.</p>}
      <button type="submit" className="pg-button pg-primary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
    </form>
  )
}
