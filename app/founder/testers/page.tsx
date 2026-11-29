import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { TesterDirectory } from "@/components/playground/tester-directory"
import { TesterSearch } from "@/components/playground/tester-search"
import { getPlaygroundAccount, searchPublishedTesters } from "@/lib/playground/database"
import { firstParam, testerSearchHref } from "@/lib/playground/routes"
import { findDemoTesters, normalizeTesterQuery, testerSearchExamples } from "@/lib/playground/testers"

export const metadata: Metadata = { title: "Find testers" }

export default async function TesterDirectoryPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[]; example?: string | string[] }>
}) {
  const [params, account] = await Promise.all([searchParams, getPlaygroundAccount()])
  const example = testerSearchExamples.find((item) => item === firstParam(params.example))
  const query = normalizeTesterQuery(firstParam(params.q)) || example || ""
  const live = account?.role === "founder"
  const page = live ? directoryPage(firstParam(params.page)) : 1
  const results = live
    ? await searchPublishedTesters(query, page)
    : { testers: findDemoTesters(query), hasMore: false }
  const { testers, hasMore } = results

  return (
    <>
      <header className="pg-page-heading">
        <h1>Find testers</h1>
        <p>{live ? "Search tester profiles by the feedback you need." : "Explore the sample directory by testing focus, platform, or name."}</p>
      </header>
      <div className="pg-directory-search"><TesterSearch query={query} /></div>
      <section className="pg-section" aria-labelledby="results-title">
        <header className="pg-section-heading">
          <div>
            <h2 id="results-title">{query ? "Search results" : live ? "Tester directory" : "Example tester profiles"}</h2>
            <p aria-live="polite">
              {testers.length} {live ? "" : "demo "}{testers.length === 1 ? "profile" : "profiles"}
              {query && <> for <strong>“{query}”</strong></>}
              {page > 1 && <> on page {page}</>}
            </p>
          </div>
          {query && <Link href="/founder/testers" className="pg-text-link">Clear search</Link>}
        </header>
        {testers.length ? (
          <TesterDirectory testers={testers} query={query} page={page} />
        ) : (
          <div className="pg-empty">
            <h3>{query ? "No testers match this search" : "No tester profiles on this page"}</h3>
            <p>{query ? "Try a shorter phrase or a different focus area." : "Published profiles appear here when they are available."}</p>
          </div>
        )}
        {(page > 1 || hasMore) && (
          <nav className="pg-pagination" aria-label="Search results pages">
            {page > 1 && <Link href={testerSearchHref(query, page - 1)} className="pg-text-link"><ArrowLeft size={16} aria-hidden="true" /> Previous page</Link>}
            {hasMore && <Link href={testerSearchHref(query, page + 1)} className="pg-text-link">Next page <ArrowRight size={16} aria-hidden="true" /></Link>}
          </nav>
        )}
      </section>
    </>
  )
}

function directoryPage(value: string | undefined) {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 && page <= 1000 ? page : 1
}
