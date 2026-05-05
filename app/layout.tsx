import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Geist_Mono } from "next/font/google"
import { AppProvider } from "@/lib/store"
import { Toaster } from "sonner"
import { TrialCountdown } from "@/components/trial-countdown"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Dakhli - Freelancer Income Tracker",
  description:
    "Track your hustle. Control your money. Dakhli helps freelancers and hustlers manage income, expenses, and savings — even with irregular payments.",
  metadataBase: new URL("https://dakhli.cloud"),
  openGraph: {
    title: "Dakhli - Freelancer Income Tracker",
    description:
      "Track your hustle. Control your money. Dakhli helps freelancers and hustlers manage income, expenses, and savings — even with irregular payments.",
    url: "https://dakhli.cloud",
    siteName: "Dakhli",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Dakhli - Track your hustle. Control your money.",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dakhli - Freelancer Income Tracker",
    description:
      "Track your hustle. Control your money. Dakhli helps freelancers and hustlers manage income, expenses, and savings — even with irregular payments.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} font-sans antialiased text-foreground bg-background`}>
        <AppProvider>
          <TrialCountdown />
          {children}
          <Toaster
            position="top-right"
            richColors
            expand={false}
            toastOptions={{
              className: "font-sans",
              style: {
                background: "oklch(0.16 0.035 155)",
                border: "1px solid oklch(0.25 0.04 155)",
                color: "oklch(0.95 0.01 155)",
                borderRadius: "1rem",
              },
            }}
          />
        </AppProvider>
      </body>
    </html>
  )
}
