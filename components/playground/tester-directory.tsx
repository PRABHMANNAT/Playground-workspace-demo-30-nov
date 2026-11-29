import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { profileInitials, type DirectoryTester } from "@/lib/playground/testers"

export function TesterAvatar({ name }: { name: string }) {
  return <span className="pg-tester-avatar" aria-hidden="true">{profileInitials(name) || "—"}</span>
}

export function TesterDirectory({ testers, query = "", page = 1 }: {
  testers: readonly DirectoryTester[]
  query?: string
  page?: number
}) {
  const params = new URLSearchParams()
  if (query) params.set("q", query)
  if (page > 1) params.set("page", String(page))
  const search = params.size ? "?" + params.toString() : ""

  return (
    <div className="pg-directory">
      <div className="pg-directory-heading" aria-hidden="true">
        <span>Tester</span><span>Testing focus</span><span>Platforms</span>
      </div>
      <ul className="pg-directory-list" role="list">
        {testers.map((tester) => (
          <li key={tester.id}>
            <Link href={`/founder/testers/${tester.id}${search}`} className="pg-tester-row">
              <span className="pg-tester-name">
                <TesterAvatar name={tester.name} />
                <span><strong>{tester.name}</strong><span>{tester.headline}</span></span>
              </span>
              <span className="pg-row-focus"><span className="sr-only">Focus: </span>{tester.focus.join(", ") || "—"}</span>
              <span className="pg-row-platforms"><span className="sr-only">Platforms: </span>{tester.platforms.join(", ") || "—"}</span>
              <ArrowRight className="pg-row-arrow" size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
