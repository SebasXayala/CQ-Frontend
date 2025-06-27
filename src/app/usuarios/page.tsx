"use client"

import Sidebar from "@/components/sidebar"

export default function UsuarioPage() {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">Gestión de usuaios</h1>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
        </div>
      </main>
    </div>
  )
}
