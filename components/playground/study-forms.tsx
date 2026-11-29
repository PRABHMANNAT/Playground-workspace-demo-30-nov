"use client"

import { useActionState, useState } from "react"
import { changeStudyStatus, createStudy, type StudyState } from "@/app/founder/studies/actions"
import type { Study } from "@/lib/playground/database"

export function CreateStudyForm() {
  const [title, setTitle] = useState("")
  const [task, setTask] = useState("")
  const [audience, setAudience] = useState("")
  const [state, submit, pending] = useActionState<StudyState, FormData>(async (previous, form) => {
    const result = await createStudy(previous, form)
    if (result.saved) {
      setTitle("")
      setTask("")
      setAudience("")
    }
    return result
  }, {})

  return (
    <form action={submit} className="pg-form pg-editor" aria-busy={pending}>
      <label>Study name<input name="title" value={title} onChange={(event) => setTitle(event.target.value)} readOnly={pending} required maxLength={120} /></label>
      <label>Task to test<textarea name="task" value={task} onChange={(event) => setTask(event.target.value)} readOnly={pending} required rows={4} maxLength={1800} /></label>
      <label>Who should test it?<input name="audience" value={audience} onChange={(event) => setAudience(event.target.value)} readOnly={pending} required maxLength={240} /></label>
      {state.error && <p className="pg-form-error" role="alert">{state.error}</p>}
      {state.saved && <p className="pg-form-message" role="status">Draft saved.</p>}
      <button className="pg-button pg-primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Save draft"}</button>
    </form>
  )
}

export function StudyStatusForm({ study }: { study: Study }) {
  const [state, submit, pending] = useActionState(changeStudyStatus, {})
  if (study.status === "closed") return null
  const publish = study.status === "draft"

  return (
    <form action={submit} aria-busy={pending}>
      <input name="id" type="hidden" value={study.id} />
      <input name="status" type="hidden" value={publish ? "open" : "closed"} />
      <button type="submit" className="pg-button pg-secondary" disabled={pending}>
        {pending ? "Updating…" : publish ? "Publish study" : "Close study"}
      </button>
      {state.error && <p className="pg-form-error" role="alert">{state.error}</p>}
    </form>
  )
}
