"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { founderDemoRoutes as routes } from "@/lib/playground/routes"
import styles from "./founder-demo.module.css"

const business = [
  { href: routes.dashboard, label: "Overview" },
  { href: routes.campaigns, label: "Campaigns" },
  { href: routes.market, label: "Market intelligence" },
  { href: routes.evidence, label: "Evidence" },
]
const sandbox = [
  { href: routes.sandbox, label: "Simulation" },
  { href: routes.agent, label: "Decision review" },
]

export function WorkspaceViews() {
  const pathname = usePathname()
  const inSandbox = sandbox.some(({ href }) => href === pathname)
  return <nav className={styles.views} aria-label={inSandbox ? "Sandbox views" : "Dashboard views"}>
    {(inSandbox ? sandbox : business).map(({ href, label }) =>
      <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
    )}
  </nav>
}
