"use client"

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { obtenerRoles, crearRol, modificarRol, eliminarRol } from "@/services/roleService";
import { useSession } from "next-auth/react";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";

interface Rol {
  id_role: number;
  name: string;
  description?: string;
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Rol[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [roleFilter, setRoleFilter] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [isEditingRole, setIsEditingRole] = useState(false);
  const [editRol, setEditRol] = useState<Rol | null>(null);
  const [editRolName, setEditRolName] = useState("");
  const [editRolDescription, setEditRolDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<AdminMenuOption>("roles");
  const { data: session } = useSession();
  const token = (session as { accessToken?: string })?.accessToken;

  useEffect(() => {
    const fetchRoles = async () => {
      if (!token) return;
      try {
        const data = await obtenerRoles(token);
        setRoles(Array.isArray(data) ? data : data.data || []);
      } catch {
        setRoles([]);
      } finally {
        setLoadingRoles(false);
      }
    };
    if (token) fetchRoles();
  }, [token]);

  const openCreateRoleDialog = () => {
    setIsEditingRole(false);
    setEditRol(null);
    setEditRolName("");
    setEditRolDescription("");
    setRoleDialogOpen(true);
    setErrorMsg(null);
  };

  const openEditRoleDialog = (rol: Rol) => {
    setIsEditingRole(true);
    setEditRol(rol);
    setEditRolName(rol.name);
    setEditRolDescription(rol.description || "");
    setRoleDialogOpen(true);
    setErrorMsg(null);
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!editRolName.trim() || !editRolDescription.trim()) return;
    try {
      if (!token) throw new Error("No hay token");
      if (isEditingRole && editRol) {
        const updated = await modificarRol(editRol.id_role, { name: editRolName, description: editRolDescription }, token);
        setRoles(roles =>
          roles.map(r => r.id_role === editRol.id_role ? { ...r, name: updated.name, description: updated.description } : r)
        );
      } else {
        const created = await crearRol({ name: editRolName, description: editRolDescription }, token);
        setRoles(prev => [...prev, created]);
      }
      setRoleDialogOpen(false);
      setEditRol(null);
      setEditRolName("");
      setEditRolDescription("");
    } catch {
      setErrorMsg("Error guardando rol");
    }
  };

  const handleDeleteRol = async (rol: Rol) => {
    if (!confirm("¿Seguro que deseas eliminar este rol?")) return;
    setErrorMsg(null);
    try {
      if (!token) throw new Error("No hay token");
      await eliminarRol(rol.id_role, token);
      setRoles(roles => roles.filter(r => r.id_role !== rol.id_role));
    } catch {
      setErrorMsg("Error eliminando rol");
    }
  };

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Administración</h1>
        <div className="flex gap-8">
          {/* Menú lateral reutilizable */}
          <AdminSideMenu active={activeMenu} onChange={setActiveMenu} />
          {/* Contenido principal */}
          <div className="flex-1">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Roles</h2>
                <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      style={{ backgroundColor: "#25ABB9" }}
                      className="text-white"
                      onClick={openCreateRoleDialog}
                    >
                      Crear Rol
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>{isEditingRole ? "Editar Rol" : "Crear Rol"}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSaveRole} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <input
                          type="text"
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Nombre del rol"
                          value={editRolName}
                          onChange={e => setEditRolName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Descripción"
                          value={editRolDescription}
                          onChange={e => setEditRolDescription(e.target.value)}
                          required
                        />
                      </div>
                      {errorMsg && (
                        <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                          {errorMsg}
                        </div>
                      )}
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                          onClick={() => setRoleDialogOpen(false)}
                          type="button"
                        >
                          Cancelar
                        </button>
                        <button
                          className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                          type="submit"
                          disabled={!editRolName.trim() || !editRolDescription.trim()}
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
                <div className="overflow-x-auto rounded-lg border"style={{ maxHeight: "500px" }}>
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
                        .filter(rol => rol.name.toLowerCase().includes(roleFilter.toLowerCase()))
                        .map((rol, idx) => (
                          <tr key={rol.id_role}>
                            <td className="px-6 py-4 text-sm text-gray-900">{rol.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{rol.description || ""}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <Button
                                className="btn-gh flex items-center gap-1 mr-2 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => openEditRoleDialog(rol)}
                              >
                                <Pencil className="w-4 h-4" /> Editar
                              </Button>
                              <Button
                                className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => handleDeleteRol(rol)}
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
          </div>
        </div>
      </main>
    </div>
  );
}
