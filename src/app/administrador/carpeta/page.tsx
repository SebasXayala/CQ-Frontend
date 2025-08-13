"use client"

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";
import { usePathname } from "next/navigation";
import { obtenerFolders, crearFolder, modificarFolder, eliminarFolder } from "@/services/folderService";
import { useSession } from "next-auth/react";

interface Carpeta {
  id: string;
  nombre: string;
  tipoDocumento: string;
  cedula: string;
  cargo: string;
  tipoPersonal: string;
  fechaCreacion: string;
  celular: string;
  email: string;
  enlace: string;
}

export default function CarpetaPage() {
  const [carpetas, setCarpetas] = useState<Carpeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [folderFilter, setFolderFilter] = useState("");
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [isEditingFolder, setIsEditingFolder] = useState(false);
  const [editCarpeta, setEditCarpeta] = useState<Carpeta | null>(null);
  const [editCarpetaData, setEditCarpetaData] = useState<Omit<Carpeta, "id" | "enlace" | "fechaCreacion">>({
    nombre: "",
    tipoDocumento: "",
    cedula: "",
    cargo: "",
    tipoPersonal: "",
    celular: "",
    email: ""
  });
  const [cargosDisponibles, setCargosDisponibles] = useState<{ id_position: string, name: string }[]>([]);
  const [perfilesDisponibles, setPerfilesDisponibles] = useState<{ id_profile: string, name: string }[]>([]);

  const { data: session } = useSession();
  const token = (session as { accessToken?: string })?.accessToken;
  useEffect(() => {
    const fetchCargos = async () => {
      if (!token) return;
      try {
        const cargos = await import("@/services/positionService").then(m => m.obtenerCargos(token));
        setCargosDisponibles(Array.isArray(cargos) ? cargos : cargos.data || []);
      } catch {
        setCargosDisponibles([]);
      }
    };
    fetchCargos();
  }, [token]);

  useEffect(() => {
    const fetchPerfiles = async () => {
      if (!token) return;
      try {
        const perfiles = await import("@/services/profileService").then(m => m.obtenerPerfiles(token));
        setPerfilesDisponibles(Array.isArray(perfiles) ? perfiles : perfiles.data || []);
      } catch {
        setPerfilesDisponibles([]);
      }
    };
    fetchPerfiles();
  }, [token]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const pathname = usePathname();
  // Detectar la opción activa según la ruta
  const getActiveMenu = (): AdminMenuOption => {
    if (pathname?.includes("/administrador/usuarios")) return "usuarios";
    if (pathname?.includes("/administrador/roles")) return "roles";
    if (pathname?.includes("/administrador/perfiles_documentos")) return "perfiles_documentos";
    if (pathname?.includes("/administrador/perfiles")) return "perfiles";
    if (pathname?.includes("/administrador/cargos")) return "cargos";
    if (pathname?.includes("/administrador/documentos")) return "documentos";
    if (pathname?.includes("/administrador/candidato")) return "candidato";
    if (pathname?.includes("/administrador/carpeta")) return "carpeta";
    return "candidato";
  };

  useEffect(() => {
    const fetchCarpetas = async () => {
      if (!token) return;
      try {
        const folders = await obtenerFolders(token);
        const carpetasAdaptadas = folders.map((folder: any) => ({
          id: folder.id_folder?.toString() || folder.id_candidate?.toString() || folder.id?.toString() || "",
          nombre: folder.candidate?.name || "",
          cedula: folder.candidate?.identifier || "",
          cargo: folder.candidate?.cargo || "",
          tipoDocumento: folder.candidate?.identifier_type || "",
          tipoPersonal: folder.candidate?.profile?.name || "",
          fechaCreacion: folder.creation_date ? new Date(folder.creation_date).toLocaleDateString("es-ES") : "",
          celular: folder.candidate?.phone || "",
          email: folder.candidate?.email || "",
          enlace: `/subida`,
        }));
        setCarpetas(carpetasAdaptadas);
      } catch {
        setCarpetas([]);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchCarpetas();
  }, [token]);

  const openCreateFolderDialog = () => {
    setIsEditingFolder(false);
    setEditCarpeta(null);
    setEditCarpetaData({
      nombre: "",
      tipoDocumento: "",
      cedula: "",
      cargo: "",
      tipoPersonal: "",
      celular: "",
      email: ""
    });
    setFolderDialogOpen(true);
    setErrorMsg(null);
  };

  const openEditFolderDialog = (carpeta: Carpeta) => {
    setIsEditingFolder(true);
    setEditCarpeta(carpeta);
    setEditCarpetaData({
      nombre: carpeta.nombre || "",
      tipoDocumento: carpeta.tipoDocumento || "",
      cedula: carpeta.cedula || "",
      cargo: carpeta.cargo || "",
      tipoPersonal: carpeta.tipoPersonal || "",
      celular: carpeta.celular || "",
      email: carpeta.email || ""
    });
    setFolderDialogOpen(true);
    setErrorMsg(null);
  };

  const handleSaveFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    // Validar que todos los campos estén llenos
    const campos = Object.values(editCarpetaData);
    if (campos.some(v => !v.trim())) {
      setErrorMsg("Todos los campos son obligatorios");
      return;
    }
    try {
      if (!token) throw new Error("No hay token");
      // Buscar los IDs de cargo y perfil
      const idPosition = cargosDisponibles.find(c => c.name === editCarpetaData.cargo)?.id_position;
      const idProfile = perfilesDisponibles.find(p => p.name === editCarpetaData.tipoPersonal)?.id_profile;
      const candidateData = {
        name: editCarpetaData.nombre,
        identifier: editCarpetaData.cedula,
        identifier_type: editCarpetaData.tipoDocumento,
        email: editCarpetaData.email,
        phone: editCarpetaData.celular,
        profile: idProfile || "",
        position: idPosition || ""
      };
      if (!isEditingFolder) {
        // Crear carpeta
        const created = await crearFolder({ candidateData }, token);
        const fechaCreacion = created.creation_date ? new Date(created.creation_date).toLocaleDateString("es-ES") : new Date().toLocaleDateString("es-ES");
        setCarpetas(prev => [...prev, {
          ...editCarpetaData,
          cargo: editCarpetaData.cargo,
          tipoPersonal: editCarpetaData.tipoPersonal,
          id: created.id_folder?.toString() || created.id_candidate?.toString() || created.id?.toString() || "",
          enlace: `/subida`,
          fechaCreacion
        }]);
      } else if (editCarpeta) {
        // Editar carpeta
        await modificarFolder(Number(editCarpeta.id), { candidateData }, token);
        setCarpetas(prev => prev.map(c =>
          c.id === editCarpeta.id
            ? {
                ...c,
                ...editCarpetaData,
                cargo: editCarpetaData.cargo,
                tipoPersonal: editCarpetaData.tipoPersonal
              }
            : c
        ));
      }
      setFolderDialogOpen(false);
      setEditCarpeta(null);
      setEditCarpetaData({
        nombre: "",
        tipoDocumento: "",
        cedula: "",
        cargo: "",
        tipoPersonal: "",
        celular: "",
        email: ""
      });
    } catch (err: any) {
      if (err?.message) {
        if (Array.isArray(err.message)) {
          setErrorMsg(err.message.join(". "));
        } else {
          setErrorMsg(err.message);
        }
      } else {
        setErrorMsg("Error guardando carpeta");
      }
    }
  };

  const handleDeleteCarpeta = async (carpeta: Carpeta) => {
    if (!confirm("¿Seguro que deseas eliminar esta carpeta?")) return;
    setErrorMsg(null);
    setErrorDialogOpen(false);
    try {
      if (!token) throw new Error("No hay token");
      await eliminarFolder(Number(carpeta.id) || 0, token);
      setCarpetas(carpetas => carpetas.filter(c => c.id !== carpeta.id));
    } catch (err: any) {
      let msg = "No se puede eliminar la carpeta porque está siendo usada en otros registros.";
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
          <AdminSideMenu active={getActiveMenu()} onChange={() => {}} />
          {/* Contenido principal */}
          <div className="flex-1">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Carpetas</h2>
                {/* Botón y diálogo de crear carpeta deshabilitados */}
              </div>
              {/* Popup de error al eliminar carpeta */}
              <Dialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Error al eliminar carpeta</DialogTitle>
                  </DialogHeader>
                  <div className="mb-3 p-2 text-red-700">
                    {errorMsg}
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={() => setErrorDialogOpen(false)} className="bg-[#25ABB9] text-white px-4 py-2 rounded">Aceptar</Button>
                  </div>
                </DialogContent>
              </Dialog>
              {/* Diálogo de edición de carpeta */}
              <Dialog open={folderDialogOpen} onOpenChange={setFolderDialogOpen}>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>{isEditingFolder ? "Editar carpeta" : "Crear carpeta"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSaveFolder} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Nombre</label>
                      <input
                        type="text"
                        className="border rounded px-3 py-2 w-full"
                        value={editCarpetaData.nombre}
                        onChange={e => setEditCarpetaData(d => ({ ...d, nombre: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Tipo de documento</label>
                      <input
                        type="text"
                        className="border rounded px-3 py-2 w-full"
                        value={editCarpetaData.tipoDocumento}
                        onChange={e => setEditCarpetaData(d => ({ ...d, tipoDocumento: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Cédula</label>
                      <input
                        type="text"
                        className="border rounded px-3 py-2 w-full"
                        value={editCarpetaData.cedula}
                        onChange={e => setEditCarpetaData(d => ({ ...d, cedula: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Email</label>
                      <input
                        type="email"
                        className="border rounded px-3 py-2 w-full"
                        value={editCarpetaData.email}
                        onChange={e => setEditCarpetaData(d => ({ ...d, email: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Celular</label>
                      <input
                        type="text"
                        className="border rounded px-3 py-2 w-full"
                        value={editCarpetaData.celular}
                        onChange={e => setEditCarpetaData(d => ({ ...d, celular: e.target.value }))}
                        required
                      />
                    </div>
                    {errorMsg && <div className="text-red-600 text-sm mb-2">{errorMsg}</div>}
                    <div className="flex justify-end gap-2">
                      <Button type="button" onClick={() => setFolderDialogOpen(false)} className="bg-gray-300 text-gray-800 px-4 py-2 rounded">Cancelar</Button>
                      <Button type="submit" className="bg-[#25ABB9] text-white px-4 py-2 rounded">Guardar</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              <div className="flex justify-between items-center mb-4">
                <input
                  type="text"
                  className="border rounded px-3 py-2 flex-1"
                  placeholder="Buscar carpeta..."
                  value={folderFilter}
                  onChange={e => setFolderFilter(e.target.value)}
                />
              </div>
              {loading ? (
                <p>Cargando carpetas...</p>
              ) : carpetas.length === 0 ? (
                <p>No hay carpetas.</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border" style={{ maxHeight: "500px" }}>
                  <table className="min-w-full">
                    <thead className="bg-[#f5f8fa]">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Nombre</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Tipo Documento</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Cédula</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Email</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Fecha Creación</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {carpetas
                        .filter(carpeta => (carpeta.nombre || "").toLowerCase().includes(folderFilter.toLowerCase()) || (carpeta.cedula || "").toLowerCase().includes(folderFilter.toLowerCase()))
                        .map((carpeta, idx) => (
                          <tr key={carpeta.id}>
                            <td className="px-4 py-2 text-sm text-gray-900">{carpeta.nombre}</td>
                            <td className="px-4 py-2 text-sm text-gray-900">{carpeta.tipoDocumento}</td>
                            <td className="px-4 py-2 text-sm text-gray-900">{carpeta.cedula}</td>
                            <td className="px-4 py-2 text-sm text-gray-900">{carpeta.email}</td>
                            <td className="px-4 py-2 text-sm text-gray-900">{carpeta.fechaCreacion}</td>
                            <td className="px-4 py-2 text-sm text-gray-900">
                              <Button
                                className="btn-gh flex items-center gap-1 mr-2 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => openEditFolderDialog(carpeta)}
                              >
                                <Pencil className="w-4 h-4" /> 
                              </Button>
                              <Button
                                className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => handleDeleteCarpeta(carpeta)}
                              >
                                <Trash2 className="w-4 h-4" /> 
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
