import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { ClerkProvider } from "@clerk/nextjs"
import "./globals.css"
import { PostHogProvider } from "@/lib/posthog"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "BioLearner - AI-Powered Biotechnology Learning Platform",
  description: "Personalized biotechnology education powered by AI",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          <PostHogProvider>{children}</PostHogProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
