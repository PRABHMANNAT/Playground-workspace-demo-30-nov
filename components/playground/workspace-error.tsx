"use client"

export default function WorkspaceError({ reset }: { reset: () => void }) {
  return (
    <section className="pg-empty">
      <h1>This page couldn’t load</h1>
      <p>Try loading it again.</p>
      <button className="pg-text-link" type="button" onClick={reset}>Try again</button>
    </section>
  )
}
