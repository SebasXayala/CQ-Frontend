"use client"
import Sidebar from "@/components/sidebar"

export default function RepositorioPage() {
  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">Repositorio de Carpetas</h1>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
        </div>
      </main>
    </div>
  )
}
