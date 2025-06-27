"use client"

import Sidebar from "@/components/sidebar"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"

interface Perfil {
  id_profile: number
  name: string
}

export default function UsuariosPage() {
  const [perfiles, setPerfiles] = useState<Perfil[]>([])
  const [loading, setLoading] = useState(true)
  const { data: session } = useSession()
  const token = (session as any)?.accessToken

  useEffect(() => {
    const fetchPerfiles = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/Profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await res.json()
        setPerfiles(Array.isArray(data) ? data : data.data || [])
      } catch (error) {
        setPerfiles([])
      } finally {
        setLoading(false)
      }
    }
    if (token) {
      fetchPerfiles()
    }
  }, [token])

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">Lista de Perfiles</h1>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          {loading ? (
            <p>Cargando perfiles...</p>
          ) : perfiles.length === 0 ? (
            <p>No hay perfiles.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {perfiles.map((perfil) => (
                    <tr key={perfil.id_profile}>
                      <td className="px-4 py-2">{perfil.id_profile}</td>
                      <td className="px-4 py-2">{perfil.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

