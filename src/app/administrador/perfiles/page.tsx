"use client"

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";
import { obtenerPerfiles, crearPerfil, modificarPerfil, eliminarPerfil } from "@/services/profileService";
import { useSession } from "next-auth/react";

interface Perfil {
  id_profile: number;
  name: string;
}

export default function PerfilesPage() {
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileFilter, setProfileFilter] = useState("");
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editPerfil, setEditPerfil] = useState<Perfil | null>(null);
  const [editPerfilName, setEditPerfilName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<AdminMenuOption>("perfiles");
  const { data: session } = useSession();
  const token = (session as { accessToken?: string })?.accessToken;

  useEffect(() => {
    const fetchPerfiles = async () => {
      if (!token) return;
      try {
        const data = await obtenerPerfiles(token);
        setPerfiles(Array.isArray(data) ? data : data.data || []);
      } catch {
        setPerfiles([]);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchPerfiles();
  }, [token]);

  const openCreateProfileDialog = () => {
    setIsEditingProfile(false);
    setEditPerfil(null);
    setEditPerfilName("");
    setProfileDialogOpen(true);
    setErrorMsg(null);
  };

  const openEditProfileDialog = (perfil: Perfil) => {
    setIsEditingProfile(true);
    setEditPerfil(perfil);
    setEditPerfilName(perfil.name);
    setProfileDialogOpen(true);
    setErrorMsg(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!editPerfilName.trim()) return;
    try {
      if (!token) throw new Error("No hay token");
      if (isEditingProfile && editPerfil) {
        const updated = await modificarPerfil(editPerfil.id_profile, { name: editPerfilName }, token);
        setPerfiles(perfiles =>
          perfiles.map(p => p.id_profile === editPerfil.id_profile ? { ...p, name: updated.name } : p)
        );
      } else {
        const created = await crearPerfil({ name: editPerfilName }, token);
        setPerfiles(prev => [...prev, created]);
      }
      setProfileDialogOpen(false);
      setEditPerfil(null);
      setEditPerfilName("");
    } catch (err: any) {
      if (err?.message) {
        if (Array.isArray(err.message)) {
          setErrorMsg(err.message.join(". "));
        } else {
          setErrorMsg(err.message);
        }
      } else {
        setErrorMsg("Error guardando perfil");
      }
    }
  };

  const handleDeletePerfil = async (perfil: Perfil) => {
    if (!confirm("¿Seguro que deseas eliminar este perfil?")) return;
    setErrorMsg(null);
    setErrorDialogOpen(false);
    try {
      if (!token) throw new Error("No hay token");
      await eliminarPerfil(perfil.id_profile, token);
      setPerfiles(perfiles => perfiles.filter(p => p.id_profile !== perfil.id_profile));
    } catch (err: any) {
      let msg = "No se puede eliminar el perfil porque está siendo usado en otros registros.";
      if (err?.message) {
        if (Array.isArray(err.message)) {
          msg = err.message.join(". ");
        } else {
          msg = err.message;
        }
      }
      setErrorMsg(msg);
      setErrorDialogOpen(true);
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
                <h2 className="text-xl font-bold text-gray-900">Perfiles</h2>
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
                      <DialogTitle>{isEditingProfile ? "Editar Perfil" : "Crear Perfil"}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSaveProfile} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <input
                          type="text"
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Nombre del perfil"
                          value={editPerfilName}
                          onChange={e => setEditPerfilName(e.target.value)}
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
                          onClick={() => setProfileDialogOpen(false)}
                          type="button"
                        >
                          Cancelar
                        </button>
                        <button
                          className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                          type="submit"
                          disabled={!editPerfilName.trim()}
                        >
                          Guardar
                        </button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              {/* Popup de error al eliminar perfil */}
              <Dialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Error al eliminar perfil</DialogTitle>
                  </DialogHeader>
                  <div className="mb-3 p-2 text-red-700">
                    {errorMsg}
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={() => setErrorDialogOpen(false)} className="bg-[#25ABB9] text-white px-4 py-2 rounded">Aceptar</Button>
                  </div>
                </DialogContent>
              </Dialog>
              <div className="flex justify-between items-center mb-4">
                <input
                  type="text"
                  className="border rounded px-3 py-2 flex-1"
                  placeholder="Buscar perfil..."
                  value={profileFilter}
                  onChange={e => setProfileFilter(e.target.value)}
                />
              </div>
              {loading ? (
                <p>Cargando perfiles...</p>
              ) : perfiles.length === 0 ? (
                <p>No hay perfiles.</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border" style={{ maxHeight: "500px" }}>
                  <table className="min-w-full">
                    <thead className="bg-[#f5f8fa]">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {perfiles
                        .filter(perfil => perfil.name.toLowerCase().includes(profileFilter.toLowerCase()))
                        .map((perfil, idx) => (
                          <tr key={perfil.id_profile}>
                            <td className="px-6 py-4 text-sm text-gray-900">{perfil.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <Button
                                className="btn-gh flex items-center gap-1 mr-2 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => openEditProfileDialog(perfil)}
                              >
                                <Pencil className="w-4 h-4" /> Editar
                              </Button>
                              <Button
                                className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => handleDeletePerfil(perfil)}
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
