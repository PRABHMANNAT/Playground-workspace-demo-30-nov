import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getPlaygroundAccount, listStudies } from "@/lib/playground/database"

export const metadata: Metadata = { title: "Test opportunities" }

export default async function TesterOpportunitiesPage() {
  const account = await getPlaygroundAccount()
  const studies = account?.role === "tester" ? await listStudies(account) : null

  return (
    <>
      <header className="pg-page-heading">
        <h1>Test opportunities</h1>
        <p>Read the task and intended audience before deciding if a study fits.</p>
      </header>
      {studies?.length ? (
        <ul className="pg-study-list">
          {studies.map((study) => (
            <li key={study.id}>
              <h2>{study.title}</h2>
              <p>{study.task}</p>
              <p className="pg-fine"><strong>Audience: </strong>{study.audience}</p>
            </li>
          ))}
        </ul>
      ) : (
        <section className="pg-empty" aria-labelledby="opportunities-title">
          <h2 id="opportunities-title">{studies ? "No open studies" : "Live studies require a connected tester account"}</h2>
          <p>Use your profile to show founders what you can test.</p>
          <Link className="pg-text-link" href="/tester">Go to my profile <ArrowRight size={16} aria-hidden="true" /></Link>
        </section>
      )}
    </>
  )
}
