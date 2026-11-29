import type React from "react"
import type { Metadata } from "next"
import { Comfortaa, Inter, Outfit, JetBrains_Mono, Source_Serif_4 } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider"
import { AristotleProvider } from "@/app/pm/aristotle-context"
import SiteFrame from "@/components/site-frame"
import "./globals.css"
import "./playground.css"

const comfortaa = Comfortaa({
  subsets: ["latin"],
  variable: "--font-comfortaa",
  weight: ["300", "400", "500", "600", "700"],
  preload: false,
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
})

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
})

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
})

export const metadata: Metadata = {
  title: { default: "Playground", template: "%s | Playground" },
  description: "Find product testers and validate what you're building with human feedback.",
  icons: { icon: "/playground/mark.png", apple: "/playground/mark.png" },
  other: { "page-type": "software", "site-kind": "software" },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-type="software" suppressHydrationWarning>
      <body className={`${comfortaa.variable} ${inter.variable} ${outfit.variable} ${jetbrainsMono.variable} ${sourceSerif.variable} font-sans antialiased`}>
        <ThemeProvider>
          <AristotleProvider>
            <SiteFrame>
              {children}
            </SiteFrame>
            <Analytics />
          </AristotleProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
