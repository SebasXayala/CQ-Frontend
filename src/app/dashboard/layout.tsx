import type React from "react"
import Sidebar from "@/components/sidebar"
import ProtectedLayout from "@/components/ProtectedLayout"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedLayout>
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </ProtectedLayout>
  )
}
