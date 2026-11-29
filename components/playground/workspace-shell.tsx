"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeftRight, Moon, Sun } from "lucide-react"
import { useAppTheme } from "@/components/theme/ThemeProvider"
import { signInHref, workspaceHome, type Workspace } from "@/lib/playground/routes"
import { PlaygroundBrand } from "./brand"

const workspaces = {
  founder: {
    other: "tester",
    settings: "/settings",
    navigation: [
      { href: "/founder", label: "Overview" },
      { href: "/founder/testers", label: "Find testers" },
    ],
  },
  tester: {
    other: "founder",
    settings: "/tester/settings",
    navigation: [
      { href: "/tester", label: "My profile" },
      { href: "/tester/opportunities", label: "Opportunities" },
    ],
  },
} as const

export function ThemeButton() {
  const { theme, toggleTheme } = useAppTheme()
  const dark = theme === "dark"
  const label = dark ? "Switch to light mode" : "Switch to dark mode"
  const Icon = dark ? Sun : Moon
  return (
    <button type="button" className="pg-icon-button" aria-label={label} title={label} onClick={toggleTheme}>
      <Icon size={18} aria-hidden="true" />
    </button>
  )
}

export function PlaygroundWorkspace({
  children, workspace, signedIn, showStudies = false,
}: {
  children: ReactNode
  workspace: Workspace
  signedIn: boolean
  showStudies?: boolean
}) {
  const pathname = usePathname()
  const config = workspaces[workspace]
  const navigation = [
    ...config.navigation,
    ...(showStudies ? [{ href: "/founder/studies", label: "Studies" }] : []),
    { href: config.settings, label: "Settings" },
  ]
  const current = navigation.findLast(({ href }) => pathname === href || pathname.startsWith(href + "/"))
  const otherLabel = config.other === "tester" ? "Tester" : "Founder"

  return (
    <div className="pg-app pg-shell">
      <a className="pg-skip" href="#playground-main">Skip to content</a>
      <header className="pg-header">
        <div className="pg-wrap pg-header-inner">
          <PlaygroundBrand href={workspaceHome[workspace]} />
          <nav className="pg-nav" aria-label={workspace === "founder" ? "Founder workspace" : "Tester workspace"}>
            {navigation.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={current?.href === href ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          <div className="pg-header-actions">
            <Link href={workspaceHome[config.other]} className="pg-workspace-switch" aria-label={otherLabel + " workspace"}>
              <ArrowLeftRight size={16} aria-hidden="true" />
              <span>{otherLabel}<span className="pg-switch-suffix"> workspace</span></span>
            </Link>
            <ThemeButton />
            {signedIn ? (
              <Link href={config.settings + "#account"} className="pg-header-account">Account</Link>
            ) : (
              <Link href={signInHref(workspace, pathname)} className="pg-header-account">Sign in</Link>
            )}
          </div>
        </div>
      </header>
      <main className="pg-main pg-wrap" id="playground-main" tabIndex={-1}>{children}</main>
      <footer className="pg-footer">
        <div className="pg-wrap"><span>Playground by InGen Labs</span><span>Product testing workspace</span></div>
      </footer>
    </div>
  )
}
