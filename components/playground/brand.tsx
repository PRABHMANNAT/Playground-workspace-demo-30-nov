import Link from "next/link"

export function PlaygroundMark({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`pg-mark ${className}`} />
}

export function PlaygroundBrand({ href = "/founder" }: { href?: string }) {
  return (
    <Link href={href} aria-label="Playground home" className="pg-brand">
      <PlaygroundMark />
      <span>playground<span className="pg-wordmark-period">.</span></span>
    </Link>
  )
}
