"use client"

import Sidebar from "@/components/sidebar"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Users, Briefcase, Settings } from "lucide-react"

interface Perfil {
  id_profile: number
  name: string
}

interface Position {
  id_position: number
  name: string
}

export default function UsuariosPage() {
  const [perfiles, setPerfiles] = useState<Perfil[]>([])
  const [loading, setLoading] = useState(true)
  const [positions, setPositions] = useState<Position[]>([])
  const [loadingPositions, setLoadingPositions] = useState(true)
  const [newPosition, setNewPosition] = useState("")
  const [creating, setCreating] = useState(false)
  const [activeTab, setActiveTab] = useState<"perfiles" | "cargos" | "configuracion">("perfiles")
  const [cargoFilter, setCargoFilter] = useState("")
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

  useEffect(() => {
    const fetchPositions = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/Position`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await res.json()
        setPositions(Array.isArray(data) ? data : data.data || [])
      } catch (error) {
        setPositions([])
      } finally {
        setLoadingPositions(false)
      }
    }
    if (token) {
      fetchPositions()
    }
  }, [token])

  const handleCreatePosition = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPosition.trim()) return
    setCreating(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/Position`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newPosition }),
      })
      if (res.ok) {
        const created = await res.json()
        setPositions((prev) => [...prev, created])
        setNewPosition("")
      }
    } finally {
      setCreating(false)
    }
  }

  // --- MENU STYLE LIKE IMAGE ---
  const tabList = [
    {
      key: "perfiles",
      label: "Perfiles",
      icon: <Users className="w-4 h-4 mr-1" />,
      count: perfiles.length,
    },
    {
      key: "cargos",
      label: "Cargos",
      icon: <Briefcase className="w-4 h-4 mr-1" />,
      count: positions.length,
    },
    {
      key: "configuracion",
      label: "Configuración",
      icon: <Settings className="w-4 h-4 mr-1" />,
      count: null,
    },
  ]

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        {/* Título principal */}
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Gestión de Usuarios</h1>
        {/* Tabs Menu */}
        <div className="flex justify-center mb-8">
          <div className="flex bg-[#f5f8fa] rounded-xl p-1 gap-2 w-full max-w-3xl">
            {tabList.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center px-6 py-2 rounded-lg font-medium transition-colors
                  ${activeTab === tab.key
                    ? "bg-white shadow text-gray-900"
                    : "bg-transparent text-gray-500 hover:text-gray-900"}`}
                style={{ minWidth: 0, flex: 1, justifyContent: "center" }}
              >
                {tab.icon}
                {tab.label}
                {typeof tab.count === "number" && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold
                    ${activeTab === tab.key ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"}`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "perfiles" && (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Lista de Perfiles de Candidatos</h2>
              <button
                className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] transition-colors font-semibold"
                type="button"
              >
                Nuevo Perfil
              </button>
            </div>
            {/* Filtro */}
            <div className="mb-4 flex items-center gap-2">
              <input
                type="text"
                className="border rounded px-3 py-2 flex-1"
                placeholder="Buscar perfil..."
                // Si quieres filtro para perfiles, agrega un estado y lógica similar a cargos
                // value={perfilFilter}
                // onChange={e => setPerfilFilter(e.target.value)}
                disabled
              />
            </div>
            {loading ? (
              <p>Cargando perfiles...</p>
            ) : perfiles.length === 0 ? (
              <p>No hay perfiles.</p>
            ) : (
              <div className="overflow-x-auto rounded-lg border">
                <table className="min-w-full">
                  <thead className="bg-[#f5f8fa]">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perfiles
                      .filter((perfil) =>
                        perfil.name.toLowerCase().includes(cargoFilter.toLowerCase())
                      )
                      .map((perfil, idx) => (
                        <tr key={perfil.id_profile} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                          <td className="px-6 py-4 text-sm text-gray-900">{perfil.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            <button
                              className="bg-[#25ABB9] text-white px-3 py-1 rounded hover:bg-[#1e8e9b] transition-colors font-semibold"
                              type="button"
                            >
                              Modificar
                            </button>
                            <button
                              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition-colors font-semibold ml-2"
                              type="button"
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "cargos" && (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Cargos</h2>
              <button
                className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] transition-colors font-semibold"
                type="button"
              >
                Nuevo Cargo
              </button>
            </div>
            <form onSubmit={handleCreatePosition} className="flex gap-2 mb-4">
              <input
                type="text"
                className="border rounded px-3 py-2 flex-1"
                placeholder="Nuevo cargo"
                value={newPosition}
                onChange={e => setNewPosition(e.target.value)}
                disabled={creating}
              />
              <button
                type="submit"
                className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] transition-colors font-semibold disabled:opacity-50"
                disabled={creating || !newPosition.trim()}
              >
                {creating ? "Creando..." : "Crear"}
              </button>
            </form>
            {/* Filtro de cargos */}
            <div className="mb-4 flex items-center gap-2">
              <input
                type="text"
                className="border rounded px-3 py-2 flex-1"
                placeholder="Buscar cargo..."
                value={cargoFilter}
                onChange={e => setCargoFilter(e.target.value)}
              />
            </div>
            {loadingPositions ? (
              <p>Cargando cargos...</p>
            ) : positions.length === 0 ? (
              <p>No hay cargos.</p>
            ) : (
              <div className="overflow-x-auto rounded-lg border">
                <table className="min-w-full">
                  <thead className="bg-[#f5f8fa]">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {positions
                      .filter(pos =>
                        pos.name.toLowerCase().includes(cargoFilter.toLowerCase())
                      )
                      .map((pos, idx) => (
                        <tr key={pos.id_position} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                          <td className="px-6 py-4 text-sm text-gray-900">{pos.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            <button
                              className="bg-[#25ABB9] text-white px-3 py-1 rounded hover:bg-[#1e8e9b] transition-colors font-semibold"
                              type="button"
                            >
                              Modificar
                            </button>
                            <button
                              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition-colors font-semibold ml-2"
                              type="button"
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "configuracion" && (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Configuración</h2>
              <button
                className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] transition-colors font-semibold"
                type="button"
              >
                Nuevo
              </button>
            </div>
            <p className="text-gray-600">Próximamente</p>
          </div>
        )}
      </main>
    </div>
  )
}

