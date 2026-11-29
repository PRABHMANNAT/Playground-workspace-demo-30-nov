import Link from "next/link"

export default function TesterNotFound() {
  return (
    <div className="pg-empty">
        <h1>Tester profile unavailable</h1>
        <Link href="/founder/testers" className="pg-text-link">Back to testers</Link>
    </div>
  )
}
