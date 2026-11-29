"use client"

import Form from "next/form"
import { useFormStatus } from "react-dom"
import { ArrowRight, LoaderCircle, Search } from "lucide-react"
import { maxSearchLength, testerSearchExamples } from "@/lib/playground/testers"

function SearchButton() {
  const { pending } = useFormStatus()
  return (
    <button className="pg-button pg-primary" type="submit" disabled={pending}>
      {pending ? "Searching…" : "Find testers"}
      {pending ? <LoaderCircle size={17} className="pg-spinner" aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
    </button>
  )
}

export function TesterSearch({ query = "" }: { query?: string }) {
  return (
    <Form action="/founder/testers" role="search" className="pg-search" key={query}>
      <label htmlFor="tester-search">What are you testing?</label>
      <div className="pg-search-line">
        <div className="pg-search-field">
          <Search size={18} aria-hidden="true" />
          <input
            id="tester-search"
            name="q"
            type="search"
            defaultValue={query}
            maxLength={maxSearchLength}
            placeholder="e.g. Mobile onboarding"
            autoComplete="off"
          />
        </div>
        <SearchButton />
      </div>
      <div className="pg-example-choice">
        <label htmlFor="tester-example">Example query</label>
        <select
          id="tester-example"
          name="example"
          className="pg-examples"
          defaultValue=""
        >
          <option value="">Choose a focus</option>
          {testerSearchExamples.map((example) => <option key={example}>{example}</option>)}
        </select>
      </div>
    </Form>
  )
}
