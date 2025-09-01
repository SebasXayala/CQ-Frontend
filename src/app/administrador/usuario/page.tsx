"use client"

import Sidebar from "@/components/sidebar"
import ProtectedLayout from "@/components/ProtectedLayout"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu"
import { obtenerRoles } from "@/services/roleService"
import { obtenerUsuarios, crearUsuario, modificarUsuario, eliminarUsuario } from "@/services/userService"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Rol {
  id_role: number
  name: string
  description?: string
}

interface Usuario {
  id_user: number
  email: string
  password?: string
  id_role: number
  role: {
    id_role: number
    name: string
    description?: string
  }
}

export default function UsuarioPage() {
  const [activeMenu, setActiveMenu] = useState<AdminMenuOption>("usuarios");
  const [roles, setRoles] = useState<Rol[]>([])
  const [loadingRoles, setLoadingRoles] = useState(true)
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loadingUsuarios, setLoadingUsuarios] = useState(true)
  const [userFilter, setUserFilter] = useState("")
  const [editUsuario, setEditUsuario] = useState<Usuario | null>(null)
  const [editUsuarioEmail, setEditUsuarioEmail] = useState("")
  const [editUsuarioPassword, setEditUsuarioPassword] = useState("")
  const [editUsuarioRole, setEditUsuarioRole] = useState<number | "">("")
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [userDialogOpen, setUserDialogOpen] = useState(false)
  const [isEditingUser, setIsEditingUser] = useState(false)
  const { data: session } = useSession()
  const token = (session as { accessToken?: string })?.accessToken

  // Cargar roles
  useEffect(() => {
    const fetchRoles = async () => {
      if (!token) return;

      try {
        const data = await obtenerRoles(token)
        setRoles(Array.isArray(data) ? data : data.data || [])
      } catch {
        setRoles([])
      } finally {
        setLoadingRoles(false)
      }
    }
    if (token) fetchRoles()
  }, [token])

  // Cargar usuarios
  useEffect(() => {
    const fetchUsuarios = async () => {
      if (!token) return;

      try {
        const data = await obtenerUsuarios(token)
        setUsuarios(Array.isArray(data) ? data : data.data || [])
      } catch {
        setUsuarios([])
      } finally {
        setLoadingUsuarios(false)
      }
    }
    if (token) fetchUsuarios()
  }, [token])

  const openCreateUserDialog = () => {
    setIsEditingUser(false)
    setEditUsuario(null)
    setEditUsuarioEmail("")
    setEditUsuarioPassword("")
    setEditUsuarioRole("")
    setUserDialogOpen(true)
    setErrorMsg(null)
  }

  const openEditUsuarioDialog = (usuario: Usuario) => {
    setIsEditingUser(true)
    setEditUsuario(usuario)
    setEditUsuarioEmail(usuario.email)
    setEditUsuarioPassword("")
    setEditUsuarioRole(usuario.id_role)
    setUserDialogOpen(true)
    setErrorMsg(null)
  }

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!token) {
      setErrorMsg("No hay token de autenticación")
      return
    }

    // Asegúrate de enviar el id_role como número
    const roleValue = editUsuarioRole === "" ? "" : Number(editUsuarioRole)
    if (!editUsuarioEmail.trim() || !roleValue || (!isEditingUser && !editUsuarioPassword.trim())) return

    try {
      if (isEditingUser && editUsuario) {
        const updated = await modificarUsuario(
          editUsuario.id_user,
          {
            email: editUsuarioEmail,
            password: editUsuarioPassword || undefined,
            id_role: roleValue
          },
          token
        )
        setUsuarios(usuarios =>
          usuarios.map(u => u.id_user === editUsuario.id_user ? { ...u, ...updated } : u)
        )
      } else {
        const payload = {
          email: editUsuarioEmail,
          password: editUsuarioPassword,
          id_role: roleValue,
        }
        const created = await crearUsuario(payload, token)
        setUsuarios(prev => [...prev, created])
      }
      setUserDialogOpen(false)
      setEditUsuario(null)
      setEditUsuarioEmail("")
      setEditUsuarioPassword("")
      setEditUsuarioRole("")
    } catch {
      setErrorMsg("Error guardando usuario")
    }
  }

  const handleDeleteUsuario = async (usuario: Usuario) => {
    if (!confirm("¿Seguro que deseas eliminar este usuario?") || !token) return
    setErrorMsg(null)
    try {
      await eliminarUsuario(usuario.id_user, token)
      setUsuarios(usuarios => usuarios.filter(u => u.id_user !== usuario.id_user))
    } catch {
      setErrorMsg("Error eliminando usuario")
    }
  }

  return (
    <ProtectedLayout>
      <div className="flex min-h-screen w-full">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Administración</h1>
          <div className="flex gap-8">
            {/* Menú lateral reutilizable */}
            <AdminSideMenu active={activeMenu} onChange={setActiveMenu} />
            {/* Contenido principal */}
            <div className="flex-1">
              {activeMenu === 'usuarios' && (
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Usuarios</h2>
                    <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          style={{ backgroundColor: "#25ABB9" }}
                          className="text-white"
                          onClick={openCreateUserDialog}
                        >
                          Crear Usuario
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>{isEditingUser ? "Editar Usuario" : "Crear Usuario"}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSaveUser} className="space-y-4 mt-4">
                          <div className="space-y-2">
                            <input
                              type="email"
                              className="border rounded px-3 py-2 w-full"
                              placeholder="Correo"
                              value={editUsuarioEmail}
                              onChange={e => setEditUsuarioEmail(e.target.value)}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <input
                              type="password"
                              className="border rounded px-3 py-2 w-full"
                              placeholder="Contraseña"
                              value={editUsuarioPassword}
                              onChange={e => setEditUsuarioPassword(e.target.value)}
                              required={!isEditingUser}
                            />
                          </div>
                          <div className="space-y-2">
                            <select
                              className="border rounded px-3 py-2 w-full"
                              value={editUsuarioRole === "" ? "" : String(editUsuarioRole)}
                              onChange={e => {
                                const value = e.target.value;
                                setEditUsuarioRole(value === "" ? "" : Number(value));
                              }}
                            >
                              <option value="">Seleccione un rol</option>
                              {roles.map(rol => (
                                <option key={rol.id_role} value={String(rol.id_role)}>
                                  {rol.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          {errorMsg && (
                            <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                              {errorMsg}
                            </div>
                          )}
                          <div className="flex justify-end gap-2 pt-2">
                            <button
                              className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                              onClick={() => setUserDialogOpen(false)}
                              type="button"
                            >
                              Cancelar
                            </button>
                            <button
                              className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                              type="submit"
                              disabled={!editUsuarioEmail.trim() || !editUsuarioRole}
                            >
                              Guardar
                            </button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <input
                      type="text"
                      className="border rounded px-3 py-2 flex-1"
                      placeholder="Buscar usuario..."
                      value={userFilter}
                      onChange={e => setUserFilter(e.target.value)}
                    />
                  </div>
                  {loadingUsuarios ? (
                    <p>Cargando usuarios...</p>
                  ) : usuarios.length === 0 ? (
                    <p>No hay usuarios.</p>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border" style={{ maxHeight: "450px" }}>
                      <table className="min-w-full">
                        <thead className="bg-[#f5f8fa]">
                          <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Correo</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Rol</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {usuarios
                            .filter(u =>
                              u.email.toLowerCase().includes(userFilter.toLowerCase()) ||
                              (u.role?.name?.toLowerCase() || "").includes(userFilter.toLowerCase())
                            )
                            .map((usuario, idx) => (
                              <tr key={usuario.id_user}>
                                <td className="px-6 py-4 text-sm text-gray-900">{usuario.email}</td>
                                <td className="px-6 py-4 text-sm text-gray-900">{usuario.role?.name || ""}</td>
                                <td className="px-6 py-4 text-sm text-gray-900">
                                  <Button
                                    className="btn-gh flex items-center gap-1 mr-2 px-3 py-2 text-sm"
                                    size="sm"
                                    onClick={() => openEditUsuarioDialog(usuario)}
                                  >
                                    <Pencil className="w-4 h-4" /> Editar
                                  </Button>
                                  <Button
                                    className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 px-3 py-2 text-sm"
                                    size="sm"
                                    onClick={() => handleDeleteUsuario(usuario)}
                                  >
                                    <Trash2 className="w-4 h-4" /> Eliminar
                                  </Button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </ProtectedLayout>
  );
}

