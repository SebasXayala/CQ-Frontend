"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function LoginPage() {
  const [usuario, setUsuario] = useState("")
  const [password, setPassword] = useState("")
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen flex bg-blue-100">
      {/* Left side */}
      <div className="w-1/2 bg-teal-400 flex items-center justify-center">
        <div className="p-8 text-white">
          <h1 className="text-5xl font-bold mb-4">Café Quindío</h1>
        </div>
      </div>
      {/* Right side */}
      <div className="w-1/2 flex items-center justify-center">
        <div className="w-full max-w-md p-8">
          <h1 className="text-4xl font-normal mb-10 text-center text-gray-900">Café Quindío</h1>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm mb-1 text-gray-700" htmlFor="usuario">
                Usuario
              </label>
              <input
                id="usuario"
                name="usuario"
                type="text"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                className="w-full px-4 py-2 rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm mb-1 text-gray-700" htmlFor="password">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-gray-800 text-white rounded-md mt-2 shadow-md hover:bg-gray-900 transition"
            >
              Iniciar Sesión
            </button>
          </form>
          <div className="mt-4 flex items-center justify-between text-xs text-gray-700">
            <span>¿Olvidaste tu contraseña?</span>
            <Link href="/recuperar" className="font-bold text-gray-900">
              Recuperar contraseña
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
