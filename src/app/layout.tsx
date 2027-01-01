import { GoogleTagManager } from "@next/third-parties/google"
import type { Metadata, Viewport } from "next"
import { Geist_Mono, Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google"
import SiteShell from "@/components/site-shell"
import "./globals.css"
import "./portfolio.css"

import { ThemeProvider } from "@/components/theme-provider"
import { siteUrl } from "@/data/profile"
import { appearanceScript } from "@/lib/appearance"
import { cn } from "@/lib/utils"

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
})

const interSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
})

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
})

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfd" },
    { media: "(prefers-color-scheme: dark)", color: "#101113" },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ahmad Zakiy — Design Engineer in Jakarta, Indonesia",
    template: "%s — Ahmad Zakiy, Design Engineer in Jakarta",
  },
  description:
    "Ahmad Zakiy is a Design Engineer building the systems that help people and AI agents turn ideas into working software.",
  icons: {
    icon: "/icon.png",
    apple: "/zakiy.png",
  },
  // Each page fills in its own title and description. The picture is opengraph-image.jpg.
  openGraph: { type: "website", siteName: "Ahmad Zakiy", url: "./" },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // The script changes <html> before React compares it.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: our own script, with no visitor input in it */}
        <script dangerouslySetInnerHTML={{ __html: appearanceScript }} />
      </head>
      <body
        className={cn(
          interSans.variable,
          instrumentSerif.variable,
          geistMono.variable,
          "relative z-10",
        )}
      >
        {process.env.NEXT_PUBLIC_GTM_ID && (
          <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
        )}
        <ThemeProvider>
          <SiteShell>{children}</SiteShell>
        </ThemeProvider>
      </body>
    </html>
  )
}
