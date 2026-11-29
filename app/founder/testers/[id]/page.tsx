import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { TesterAvatar } from "@/components/playground/tester-directory"
import { getPlaygroundAccount, getPublishedTester } from "@/lib/playground/database"
import { firstParam, testerSearchHref } from "@/lib/playground/routes"
import { demoTesters, normalizeTesterQuery, type DirectoryTester } from "@/lib/playground/testers"

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const example = demoTesters.find((tester) => tester.id === id)
  return { title: example ? example.name + " · Example tester" : "Tester profile" }
}

async function loadTester(id: string): Promise<DirectoryTester | null> {
  const example = demoTesters.find((tester) => tester.id === id)
  if (example) return { ...example, demo: true }
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return null
  const account = await getPlaygroundAccount()
  return account?.role === "founder" ? getPublishedTester(id) : null
}

export default async function TesterProfilePage({ params, searchParams }: Props) {
  const [{ id }, search] = await Promise.all([params, searchParams])
  const tester = await loadTester(id)
  if (!tester) notFound()
  const back = testerSearchHref(normalizeTesterQuery(firstParam(search.q)), Number(firstParam(search.page)))

  return (
    <article className="pg-profile">
      <Link href={back} className="pg-text-link pg-back-link"><ArrowLeft size={16} aria-hidden="true" /> Back to testers</Link>
      <header className="pg-profile-header">
        <TesterAvatar name={tester.name} />
        <div>
          {tester.demo && <p className="pg-fine">Example profile</p>}
          <h1>{tester.name}</h1>
          <p>{tester.headline}</p>
        </div>
      </header>
      <div className="pg-profile-grid">
        <section aria-labelledby="about-tester" className="pg-profile-about">
          <h2 id="about-tester">How {tester.name.split(" ")[0]} tests</h2>
          <p>{tester.about}</p>
          {tester.focus.length > 0 && (
            <>
              <h3>Focus areas</h3>
              <p>{tester.focus.join(", ")}</p>
            </>
          )}
        </section>
        <aside className="pg-profile-facts" aria-labelledby="tester-formats-title">
          <h2 id="tester-formats-title">Testing setup</h2>
          <dl className="pg-definition-list">
            <div><dt>Platforms</dt><dd>{tester.platforms.join(", ") || "Not specified"}</dd></div>
            <div><dt>Methods</dt><dd>{tester.methods.join(", ") || "Not specified"}</dd></div>
          </dl>
        </aside>
      </div>
    </article>
  )
}
