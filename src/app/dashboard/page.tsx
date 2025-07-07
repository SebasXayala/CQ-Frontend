"use client"
import Sidebar from "@/components/sidebar"

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full">
      <main className="flex-1 p-6 overflow-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">Dashboard</h1>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
        </div>
      </main>
    </div>
  )
}
