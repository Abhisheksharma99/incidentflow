import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/contexts/AuthContext"
import { IncidentProvider } from "@/contexts/IncidentContext"
import AuthWrapper from "@/components/AuthWrapper"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "IncidentFlow - Professional Incident Management",
  description: "Modern incident reporting, review, and management system with role-based access control",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <IncidentProvider>
            <AuthWrapper>{children}</AuthWrapper>
          </IncidentProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
