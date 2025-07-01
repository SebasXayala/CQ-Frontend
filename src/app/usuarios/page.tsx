"use client"

import Sidebar from "@/components/sidebar"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Users, Briefcase, Settings } from "lucide-react"
import { modificarPerfil, eliminarPerfil } from "@/services/profileService"
import { modificarCargo, eliminarCargo } from "@/services/positionService"
import { obtenerRoles, crearRol, modificarRol, eliminarRol } from "@/services/roleService"
import { obtenerUsuarios, crearUsuario, modificarUsuario, eliminarUsuario } from "@/services/userService"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

interface Perfil {
  id_profile: number
  name: string
}

interface Position {
  id_position: number
  name: string
}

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

export default function UsuariosPage() {
  const [perfiles, setPerfiles] = useState<Perfil[]>([])
  const [loading, setLoading] = useState(true)
  const [positions, setPositions] = useState<Position[]>([])
  const [loadingPositions, setLoadingPositions] = useState(true)
  const [roles, setRoles] = useState<Rol[]>([])
  const [loadingRoles, setLoadingRoles] = useState(true)
  const [newPosition, setNewPosition] = useState("")
  const [creating, setCreating] = useState(false)
  const [newRole, setNewRole] = useState("")
  const [newRoleDescription, setNewRoleDescription] = useState("")
  const [creatingRole, setCreatingRole] = useState(false)
  const [activeTab, setActiveTab] = useState<"perfiles" | "cargos"  | "roles" | "usuarios">("perfiles")
  const [cargoFilter, setCargoFilter] = useState("")
  const [roleFilter, setRoleFilter] = useState("")
  const [userFilter, setUserFilter] = useState("")
  const [editPerfil, setEditPerfil] = useState<Perfil | null>(null)
  const [editPerfilName, setEditPerfilName] = useState("")
  const [editCargo, setEditCargo] = useState<Position | null>(null)
  const [editCargoName, setEditCargoName] = useState("")
  const [editRol, setEditRol] = useState<Rol | null>(null)
  const [editRolName, setEditRolName] = useState("")
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loadingUsuarios, setLoadingUsuarios] = useState(true)
  const [newUserEmail, setNewUserEmail] = useState("")
  const [newUserPassword, setNewUserPassword] = useState("")
  const [newUserRole, setNewUserRole] = useState<number | "">("")
  const [creatingUser, setCreatingUser] = useState(false)
  const [editUsuario, setEditUsuario] = useState<Usuario | null>(null)
  const [editUsuarioEmail, setEditUsuarioEmail] = useState("")
  const [editUsuarioPassword, setEditUsuarioPassword] = useState("")
  const [editUsuarioRole, setEditUsuarioRole] = useState<number | "">("")
  const [modalOpen, setModalOpen] = useState(false)
  const [modalType, setModalType] = useState<"perfil" | "cargo" | "rol" | "usuario" | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [userDialogOpen, setUserDialogOpen] = useState(false)
  const [roleDialogOpen, setRoleDialogOpen] = useState(false)
  const [isEditingUser, setIsEditingUser] = useState(false)
  const [isEditingRole, setIsEditingRole] = useState(false)
  const [profileDialogOpen, setProfileDialogOpen] = useState(false)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [positionDialogOpen, setPositionDialogOpen] = useState(false)
  const [isEditingPosition, setIsEditingPosition] = useState(false)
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

  // Cargar roles
  useEffect(() => {
    const fetchRoles = async () => {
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
        const contentType = res.headers.get("content-type")
        if (contentType && contentType.includes("application/json")) {
          const created = await res.json()
          setPositions((prev) => [...prev, created])
        }
        setNewPosition("")
      } else {
        setErrorMsg("Error creando cargo")
      }
    } catch (err: any) {
      setErrorMsg("Error creando cargo")
    } finally {
      setCreating(false)
    }
  }

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newRole.trim() || !newRoleDescription.trim()) return
    setCreatingRole(true)
    try {
      const created = await crearRol({ name: newRole, description: newRoleDescription }, token)
      setRoles(prev => [...prev, created])
      setNewRole("")
      setNewRoleDescription("")
    } catch (err: any) {
      setErrorMsg("Error creando rol")
    } finally {
      setCreatingRole(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUserEmail.trim() || !newUserPassword.trim() || !newUserRole) return
    setCreatingUser(true)
    try {
      // Asegúrate de enviar el id_role como número
      const payload = {
        email: newUserEmail,
        password: newUserPassword,
        id_role: typeof newUserRole === "string" ? Number(newUserRole) : newUserRole,
      }
      const created = await crearUsuario(payload, token)
      setUsuarios(prev => [...prev, created])
      setNewUserEmail("")
      setNewUserPassword("")
      setNewUserRole("")
    } catch (err: any) {
      setErrorMsg("Error creando usuario")
    } finally {
      setCreatingUser(false)
    }
  }

  const closeModal = () => { setModalOpen(false); setErrorMsg(null); }
  const openEdit = (item: Perfil | Position | Usuario, type: "perfil" | "cargo" | "usuario") => {
    setErrorMsg(null)
    if (type === "perfil") {
      setEditPerfil(item as Perfil)
      setEditPerfilName((item as Perfil).name)
    } else if (type === "cargo") {
      setEditCargo(item as Position)
      setEditCargoName((item as Position).name)
    } else if (type === "usuario") {
      setEditUsuario(item as Usuario)
      setEditUsuarioEmail((item as Usuario).email)
      setEditUsuarioPassword("")
      setEditUsuarioRole((item as Usuario).id_role)
    }
    setModalType(type)
    setModalOpen(true)
  }

  const openEditRoleDialog = (rol: Rol) => {
    setIsEditingRole(true)
    setEditRol(rol)
    setEditRolName(rol.name)
    setRoleDialogOpen(true)
    setErrorMsg(null)
  }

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

  const openEditProfileDialog = (perfil: Perfil) => {
    setIsEditingProfile(true)
    setEditPerfil(perfil)
    setEditPerfilName(perfil.name)
    setProfileDialogOpen(true)
    setErrorMsg(null)
  }

  const openCreateProfileDialog = () => {
    setIsEditingProfile(false)
    setEditPerfil(null)
    setEditPerfilName("")
    setProfileDialogOpen(true)
    setErrorMsg(null)
  }

  const openEditPositionDialog = (cargo: Position) => {
    setIsEditingPosition(true)
    setEditCargo(cargo)
    setEditCargoName(cargo.name)
    setPositionDialogOpen(true)
    setErrorMsg(null)
  }

  const openCreatePositionDialog = () => {
    setIsEditingPosition(false)
    setEditCargo(null)
    setEditCargoName("")
    setPositionDialogOpen(true)
    setErrorMsg(null)
  }

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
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
    } catch (err: any) {
      setErrorMsg(err?.message || "Error guardando usuario")
    }
  }

  const handleSaveEditPerfil = async () => {
    if (!editPerfil) return
    setErrorMsg(null)
    try {
      const updated = await modificarPerfil(editPerfil.id_profile, { name: editPerfilName }, token)
      setPerfiles(perfiles =>
        perfiles.map(p => p.id_profile === editPerfil.id_profile ? { ...p, name: updated.name } : p)
      )
      closeModal()
      setEditPerfil(null)
    } catch (err: any) {
      setErrorMsg(err?.message || "Error modificando perfil")
    }
  }
  const handleDeletePerfil = async (perfil: Perfil) => {
    if (!confirm("¿Seguro que deseas eliminar este perfil?")) return
    setErrorMsg(null)
    try {
      await eliminarPerfil(perfil.id_profile, token)
      setPerfiles(perfiles =>
        perfiles.filter(p => p.id_profile !== perfil.id_profile)
      )
    } catch (err: any) {
      setErrorMsg("No se puede eliminar el perfil porque está siendo usado en otros registros.")
    }
  }

  const handleSaveEditCargo = async () => {
    if (!editCargo) return
    setErrorMsg(null)
    try {
      const updated = await modificarCargo(editCargo.id_position, { name: editCargoName }, token)
      setPositions(positions =>
        positions.map(c => c.id_position === editCargo.id_position ? { ...c, name: updated.name } : c)
      )
      closeModal()
      setEditCargo(null)
    } catch (err: any) {
      setErrorMsg(err?.message || "Error modificando cargo")
    }
  }
  const handleDeleteCargo = async (cargo: Position) => {
    if (!confirm("¿Seguro que deseas eliminar este cargo?")) return
    setErrorMsg(null)
    try {
      await eliminarCargo(cargo.id_position, token)
      setPositions(positions => positions.filter(c => c.id_position !== cargo.id_position))
    } catch (err: any) {
      setErrorMsg("No se puede eliminar el cargo porque está siendo usado en otros registros.")
    }
  }

  const handleSaveEditRol = async () => {
    if (!editRol) return
    setErrorMsg(null)
    try {
      const updated = await modificarRol(
        editRol.id_role,
        { name: editRolName, description: editRol.description ?? "" },
        token
      )
      setRoles(roles =>
        roles.map(r => r.id_role === editRol.id_role ? { ...r, name: updated.name, description: updated.description } : r)
      )
      closeModal()
      setEditRol(null)
    } catch (err: any) {
      setErrorMsg(err?.message || "Error modificando rol")
    }
  }
  const handleDeleteRol = async (rol: Rol) => {
    if (!confirm("¿Seguro que deseas eliminar este rol?")) return
    setErrorMsg(null)
    try {
      await eliminarRol(rol.id_role, token)
      setRoles(roles => roles.filter(r => r.id_role !== rol.id_role))
    } catch (err: any) {
      setErrorMsg(err?.message || "Error eliminando rol")
    }
  }

  const handleDeleteUsuario = async (usuario: Usuario) => {
    if (!confirm("¿Seguro que deseas eliminar este usuario?")) return
    setErrorMsg(null)
    try {
      await eliminarUsuario(usuario.id_user, token)
      setUsuarios(usuarios => usuarios.filter(u => u.id_user !== usuario.id_user))
    } catch (err: any) {
      setErrorMsg(err?.message || "Error eliminando usuario")
    }
  }

  const tabList = [
    {
      key: "usuarios",
      label: "Usuarios",
      icon: <Users className="w-4 h-4 mr-1" />,
      count: usuarios.length,
    },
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
      key: "roles",
      label: "Roles",
      icon: <Settings className="w-4 h-4 mr-1" />,
      count: roles.length,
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
            {tabList.map((tab, idx) => (
              <button
                key={tab.key || idx}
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
        {activeTab === "usuarios" && (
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
                    <DialogTitle>{isEditingUser ? "Modificar Usuario" : "Crear Usuario"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSaveUser} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium">Correo</label>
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
                      <label className="block text-sm font-medium">Contraseña {isEditingUser && <span className="text-xs text-gray-500">(dejar vacío para no cambiar)</span>}</label>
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
                      <label className="block text-sm font-medium">Rol</label>
                      {/* Usar Select de shadcn/ui para roles */}
                      <div className="space-y-3">
                        <Label>Rol</Label>
                        <Select
                          value={
                            editUsuarioRole === ""
                              ? ""
                              : (
                                  roles.find(
                                    r =>
                                      String(r.id_role ?? r.id_role) === String(editUsuarioRole)
                                  )?.name || ""
                                )
                          }
                          onValueChange={value => {
                            const rol = roles.find(r => r.name === value);
                            setEditUsuarioRole(rol ? (rol.id_role ?? rol.id_role) : "");
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione el rol" />
                          </SelectTrigger>
                          <SelectContent>
                            {roles.map(rol => (
                              <SelectItem key={`rol-${rol.id_role ?? rol.id_role}`} value={rol.name}>
                                {rol.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {/* El usuario solo ve el nombre del rol, nunca el id */}
                      </div>
                    </div>
                    {errorMsg && (
                      <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                        {errorMsg}
                      </div>
                    )}
                    <div className="flex justify-end gap-2 pt-2">
                      <Button type="button" variant="outline" onClick={() => setUserDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        style={{ backgroundColor: "#25ABB9" }}
                        className="text-white"
                        disabled={
                          !editUsuarioEmail.trim() ||
                          !editUsuarioRole ||
                          (!isEditingUser && !editUsuarioPassword.trim())
                        }
                      >
                        {isEditingUser ? "Guardar Cambios" : "Crear"}
                      </Button>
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
              <div className="overflow-x-auto rounded-lg border">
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
                        <tr key={`${usuario.id_user}-${idx}`} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                          <td className="px-6 py-4 text-sm text-gray-900">{usuario.email}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {usuario.role?.name || roles.find(r => r.id_role === usuario.id_role)?.name || "Sin rol"}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            <Button
                              type="button"
                              style={{ backgroundColor: "#25ABB9" }}
                              className="text-white px-4 py-2 rounded font-semibold"
                              onClick={() => openEditUsuarioDialog(usuario)}
                            >
                              Modificar
                            </Button>
                            <Button
                              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 font-semibold ml-2"
                              type="button"
                              onClick={() => handleDeleteUsuario(usuario)}
                            >
                              Eliminar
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

        {activeTab === "perfiles" && (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Lista de Perfiles de Candidatos</h2>
              <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    style={{ backgroundColor: "#25ABB9" }}
                    className="text-white"
                    onClick={openCreateProfileDialog}
                  >
                    Crear Perfil
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>{isEditingProfile ? "Modificar Perfil" : "Crear Perfil"}</DialogTitle>
                  </DialogHeader>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (isEditingProfile) {
                        await handleSaveEditPerfil();
                      } else {
                        // Crear perfil: deberías tener una función handleCreateProfile similar a handleCreateRole
                      }
                      setProfileDialogOpen(false);
                    }}
                    className="space-y-4 mt-4"
                  >
                    <div className="space-y-2">
                      <label className="block text-sm font-medium">Nombre del Perfil</label>
                      <input
                        type="text"
                        className="border rounded px-3 py-2 w-full"
                        placeholder="Nombre del perfil"
                        value={editPerfilName}
                        onChange={e => setEditPerfilName(e.target.value)}
                        required
                        autoFocus
                      />
                    </div>
                    {errorMsg && (
                      <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                        {errorMsg}
                      </div>
                    )}
                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setProfileDialogOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        style={{ backgroundColor: "#25ABB9" }}
                        className="text-white"
                        disabled={!editPerfilName.trim()}
                      >
                        {isEditingProfile ? "Guardar Cambios" : "Crear"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="flex justify-between items-center mb-4">
              <input
                type="text"
                className="border rounded px-3 py-2 flex-1"
                placeholder="Buscar perfil..."
                value={cargoFilter}
                onChange={e => setCargoFilter(e.target.value)}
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
                            <Button
                              type="button"
                              style={{ backgroundColor: "#25ABB9" }}
                              className="text-white px-4 py-2 rounded font-semibold"
                              onClick={() => openEditProfileDialog(perfil)}
                            >
                              Modificar
                            </Button>
                            <Button
                              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 font-semibold ml-2"
                              type="button"
                              onClick={() => handleDeletePerfil(perfil)}
                            >
                              Eliminar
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

        {activeTab === "cargos" && (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Cargos</h2>
              <Dialog open={positionDialogOpen} onOpenChange={setPositionDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    style={{ backgroundColor: "#25ABB9" }}
                    className="text-white"
                    onClick={openCreatePositionDialog}
                  >
                    Crear Cargo
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>{isEditingPosition ? "Modificar Cargo" : "Crear Cargo"}</DialogTitle>
                  </DialogHeader>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (isEditingPosition) {
                        await handleSaveEditCargo();
                      } else {
                        await handleCreatePosition(e);
                      }
                      setPositionDialogOpen(false);
                    }}
                    className="space-y-4 mt-4"
                  >
                    <div className="space-y-2">
                      <label className="block text-sm font-medium">Nombre del Cargo</label>
                      <input
                        type="text"
                        className="border rounded px-3 py-2 w-full"
                        placeholder="Nombre del cargo"
                        value={isEditingPosition ? editCargoName : newPosition}
                        onChange={e => isEditingPosition ? setEditCargoName(e.target.value) : setNewPosition(e.target.value)}
                        required
                        autoFocus
                      />
                    </div>
                    {errorMsg && (
                      <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                        {errorMsg}
                      </div>
                    )}
                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setPositionDialogOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        style={{ backgroundColor: "#25ABB9" }}
                        className="text-white"
                        disabled={isEditingPosition ? !editCargoName.trim() : !newPosition.trim()}
                      >
                        {isEditingPosition ? "Guardar Cambios" : "Crear"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="flex justify-between items-center mb-4">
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
                            <Button
                              type="button"
                              style={{ backgroundColor: "#25ABB9" }}
                              className="text-white px-4 py-2 rounded font-semibold"
                              onClick={() => openEditPositionDialog(pos)}
                            >
                              Modificar
                            </Button>
                            <Button
                              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 font-semibold ml-2"
                              type="button"
                              onClick={() => handleDeleteCargo(pos)}
                            >
                              Eliminar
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

        {activeTab === "roles" && (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Roles</h2>
              <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    style={{ backgroundColor: "#25ABB9" }}
                    className="text-white"
                    onClick={() => {
                      setIsEditingRole(false)
                      setEditRol(null)
                      setEditRolName("")
                      setRoleDialogOpen(true)
                      setErrorMsg(null)
                    }}
                  >
                    Crear Rol
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>{isEditingRole ? "Modificar Rol" : "Crear Rol"}</DialogTitle>
                  </DialogHeader>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (isEditingRole) {
                        await handleSaveEditRol();
                      } else {
                        await handleCreateRole(e);
                      }
                      setRoleDialogOpen(false);
                    }}
                    className="space-y-4 mt-4"
                  >
                    <div className="space-y-2">
                      <label className="block text-sm font-medium">Nombre del Rol</label>
                      <input
                        type="text"
                        className="border rounded px-3 py-2 w-full"
                        placeholder="Nombre del rol"
                        value={isEditingRole ? editRolName : newRole}
                        onChange={e => isEditingRole ? setEditRolName(e.target.value) : setNewRole(e.target.value)}
                        required
                        autoFocus
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium">Descripción</label>
                      <input
                        type="text"
                        className="border rounded px-3 py-2 w-full"
                        placeholder="Descripción"
                        value={isEditingRole ? (editRol?.description ?? "") : newRoleDescription}
                        onChange={e => {
                          if (isEditingRole) {
                            if (editRol) setEditRol({ ...editRol, description: e.target.value });
                          } else {
                            setNewRoleDescription(e.target.value);
                          }
                        }}
                        required
                      />
                    </div>
                    {errorMsg && (
                      <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                        {errorMsg}
                      </div>
                    )}
                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setRoleDialogOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        style={{ backgroundColor: "#25ABB9" }}
                        className="text-white"
                        disabled={
                          isEditingRole
                            ? !editRolName.trim() || !(editRol?.description ?? "").trim()
                            : !newRole.trim() || !newRoleDescription.trim()
                        }
                      >
                        {isEditingRole ? "Guardar Cambios" : "Crear"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="flex justify-between items-center mb-4">
              <input
                type="text"
                className="border rounded px-3 py-2 flex-1"
                placeholder="Buscar rol..."
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
              />
            </div>
            {loadingRoles ? (
              <p>Cargando roles...</p>
            ) : roles.length === 0 ? (
              <p>No hay roles.</p>
            ) : (
              <div className="overflow-x-auto rounded-lg border">
                <table className="min-w-full">
                  <thead className="bg-[#f5f8fa]">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Descripción</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roles
                      .filter(rol =>
                        rol.name.toLowerCase().includes(roleFilter.toLowerCase())
                      )
                      .map((rol, idx) => (
                        <tr key={rol.id_role} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                          <td className="px-6 py-4 text-sm text-gray-900">{rol.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">{rol.description || ""}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            <Button
                              type="button"
                              style={{ backgroundColor: "#25ABB9" }}
                              className="text-white px-4 py-2 rounded font-semibold"
                              onClick={() => openEditRoleDialog(rol)}
                            >
                              Modificar
                            </Button>
                            <Button
                              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 font-semibold ml-2"
                              type="button"
                              onClick={() => handleDeleteRol(rol)}
                            >
                              Eliminar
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

        {/* Mensaje de error */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded border border-red-200">
            {errorMsg}
          </div>
        )}

        {/* Modal para editar perfil/cargo/rol/usuario */}
        {modalOpen && modalType !== "rol" && modalType !== "perfil" && modalType !== "cargo" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md relative animate-fadeIn">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl"
                onClick={closeModal}
                aria-label="Cerrar"
              >
                ×
              </button>
              <h3 className="text-xl font-bold mb-4 text-gray-900">
                {modalType === "perfil"
                  ? "Editar Perfil"
                  : modalType === "cargo"
                  ? "Editar Cargo"
                  : "Editar Usuario"}
              </h3>
              {errorMsg && (
                <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                  {errorMsg}
                </div>
              )}
              {modalType === "usuario" ? (
                <>
                  <input
                    type="email"
                    className="border rounded px-3 py-2 w-full mb-2"
                    placeholder="Correo"
                    value={editUsuarioEmail}
                    onChange={e => setEditUsuarioEmail(e.target.value)}
                  />
                  <input
                    type="password"
                    className="border rounded px-3 py-2 w-full mb-2"
                    placeholder="Contraseña (dejar vacío para no cambiar)"
                    value={editUsuarioPassword}
                    onChange={e => setEditUsuarioPassword(e.target.value)}
                  />
                  <select
                    className="border rounded px-3 py-2 w-full mb-4"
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
                </>
              ) : (
                <input
                  type="text"
                  className="border rounded px-3 py-2 w-full mb-4"
                  value={
                    modalType === "perfil"
                      ? editPerfilName
                      : modalType === "cargo"
                      ? editCargoName
                      : editRolName
                  }
                  onChange={e =>
                    modalType === "perfil"
                      ? setEditPerfilName(e.target.value)
                      : modalType === "cargo"
                      ? setEditCargoName(e.target.value)
                      : setEditRolName(e.target.value)
                  }
                  autoFocus
                />
              )}
              <div className="flex justify-end gap-2">
                <button
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                  onClick={closeModal}
                  type="button"
                >
                  Cancelar
                </button>
                <button
                  className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                  onClick={
                    modalType === "perfil"
                      ? handleSaveEditPerfil
                      : modalType === "cargo"
                      ? handleSaveEditCargo
                      : handleSaveUser 
                  }
                  type="button"
                  disabled={
                    modalType === "perfil"
                      ? !editPerfilName.trim()
                      : modalType === "cargo"
                      ? !editCargoName.trim()
                      : modalType === "rol"
                      ? !editRolName.trim() || !(editRol?.description ?? "").trim()
                      : !editUsuarioEmail.trim() || !editUsuarioRole
                  }
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}




