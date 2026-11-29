"use client"

import { createContext, useContext, useEffect, useReducer, useState, type Dispatch, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Box, ChevronDown, FlaskConical, Handshake, LayoutDashboard, Menu, ScanSearch, X } from "lucide-react"
import { demoReducer, demoStorageKey, initialDemoState, restoreDemoState, type DemoAction, type DemoProduct, type DemoState } from "@/lib/playground/founder-demo"
import { founderDemoRoutes } from "@/lib/playground/routes"
import { PlaygroundBrand, PlaygroundMark } from "../brand"
import { PersonAvatar } from "../person-avatar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ThemeButton } from "../workspace-shell"
import styles from "./founder-demo.module.css"

const navigation = [
  { title: "Business dashboard", href: founderDemoRoutes.dashboard, icon: LayoutDashboard, pages: [founderDemoRoutes.dashboard, founderDemoRoutes.campaigns, founderDemoRoutes.market, founderDemoRoutes.evidence] },
  { title: "Sherlock Sandbox", href: founderDemoRoutes.sandbox, icon: FlaskConical, pages: [founderDemoRoutes.sandbox, founderDemoRoutes.agent] },
  { title: "Pilot recruitment", href: founderDemoRoutes.pilots, icon: ScanSearch, pages: [founderDemoRoutes.pilots] },
  { title: "Connections", href: founderDemoRoutes.connections, icon: Handshake, pages: [founderDemoRoutes.connections] },
]

const FounderDemoContext = createContext<{
  state: DemoState
  product: DemoProduct
  dispatch: Dispatch<DemoAction>
} | null>(null)

export function useFounderDemo() {
  const workspace = useContext(FounderDemoContext)
  if (!workspace) throw new Error("Founder demo pages need the founder demo workspace")
  return workspace
}

export function FounderDemoWorkspace({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const studio = pathname === founderDemoRoutes.pilots || pathname === founderDemoRoutes.sandbox
  const dashboard = pathname === founderDemoRoutes.dashboard
  const [menuOpen, setMenuOpen] = useState(false)
  const [state, dispatch] = useReducer(demoReducer, initialDemoState)
  const [ready, setReady] = useState(false)
  const product = state.products.find(({ id }) => id === state.productId) ?? state.products[0]

  useEffect(() => {
    try {
      dispatch({ type: "restore", state: restoreDemoState(sessionStorage.getItem(demoStorageKey)) })
    } catch {
      // The demo can still run in memory if browser storage is unavailable.
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      sessionStorage.setItem(demoStorageKey, JSON.stringify(state))
    } catch {
      // A blocked or full store should not interrupt the current visit.
    }
  }, [ready, state])

  return (
    <FounderDemoContext.Provider value={{ state, product, dispatch }}>
      <div className={`pg-app ${styles.workspace}`}>
        <a href="#founder-demo-main" className="pg-skip">Skip to content</a>
        <div className={styles.frame} data-studio={studio || undefined}>
          <aside className={styles.sidebar} aria-label="Playground workspace">
            <div className={styles.brandRow}>
              <Link href={founderDemoRoutes.dashboard} className={styles.compactBrand} aria-label="Playground home">
                <PlaygroundMark />
              </Link>
              <div className={styles.fullBrand}><PlaygroundBrand href={founderDemoRoutes.dashboard} /></div>
              <button className={styles.menuButton} type="button" aria-label={menuOpen ? "Close workspace menu" : "Open workspace menu"}
                aria-controls="founder-demo-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
                {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              </button>
            </div>
            <div className={styles.navArea} id="founder-demo-navigation" data-open={menuOpen}>
              <nav className={styles.nav} aria-label="Founder workspace">
                <p className={styles.navLabel}>Workspace</p>
                {navigation.map(({ title, href, pages, icon: Icon }) => (
                  <Link key={href} href={href} className={styles.navLink} aria-current={href === pathname ? "page" : pages.some((route) => route === pathname) ? "location" : undefined} onClick={() => setMenuOpen(false)}>
                    <Icon size={17} aria-hidden="true" />
                    <span>{title}</span>
                  </Link>
                ))}
              </nav>
              <div className={styles.sidebarFooter}>
                <Popover>
                  <PopoverTrigger asChild><button className={styles.navLink} aria-label="Workspace settings" type="button"><PersonAvatar avatar="vibrent_6" size={28} /><span>Workspace settings</span></button></PopoverTrigger>
                  <PopoverContent className={styles.accountPanel} side="right" align="end" aria-label="Workspace settings">
                    <strong>Swasth MedTech</strong>
                    <div>Appearance <ThemeButton /></div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </aside>

          <div className={styles.body}>
            {!dashboard && <header className={styles.toolbar}>
              {studio ? <h1 className={styles.studioTitle}>{pathname === founderDemoRoutes.pilots ? "Pilot recruitment" : "Sherlock Sandbox"}</h1> : <p className={styles.demoIndicator}><span aria-hidden="true" />Swasth MedTech</p>}
              <div className={styles.productPicker}>
                <label htmlFor="demo-active-product">Product</label>
                <div className={styles.selectWrap}>
                  <Box size={16} aria-hidden="true" />
                  <select id="demo-active-product" value={product.id} onChange={(event) => dispatch({ type: "select-product", id: event.target.value })}>
                    {state.products.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </div>
              </div>
            </header>}
            <main id="founder-demo-main" className={styles.main} tabIndex={-1}>
              <div className={dashboard ? `${styles.content} ${styles.dashboardContent}` : styles.content} key={product.id}>{children}</div>
            </main>
          </div>
        </div>
      </div>
    </FounderDemoContext.Provider>
  )
}
