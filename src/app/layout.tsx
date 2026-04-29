"use client"

import { Inter } from "next/font/google"
import "./globals.css"
import { Sidebar } from "@/components/sidebar"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { usePathname } from "next/navigation"

const inter = Inter({ subsets: ["latin"] })

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, isLoading } = useAuth()

  // Pages that don't need sidebar (login at root, candidate portal, assessment creation)
  const isLoginPage = pathname === "/"
  const isCandidatePortal = pathname.startsWith("/portal")
  const isCreateAssessment = pathname.startsWith("/create-assessment")

  if (isLoginPage || isCandidatePortal || isCreateAssessment) {
    return <>{children}</>
  }

  // Orchestrator layout with sidebar
  return (
    <div className="flex h-screen w-full bg-zinc-50 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto w-full">
        {children}
      </main>
    </div>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <LayoutContent>{children}</LayoutContent>
        </AuthProvider>
      </body>
    </html>
  )
}
