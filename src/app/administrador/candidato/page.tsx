"use client"

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";
import { obtenerCandidatos, actualizarCandidato, eliminarCandidato, verificarCandidatoExistente } from "@/services/candidateService";
import { crearFolder } from "@/services/folderService";
import { Pencil, Trash2 } from "lucide-react";
import { obtenerCargos } from "@/services/positionService";
import { obtenerPerfiles } from "@/services/profileService";
import { useSession } from "next-auth/react";
import { obtenerCandidateStatus } from "@/services/candidateStatusService";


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
  estado: string;
  enlace: string;
}

interface Position {
  id_position: number;
  name: string;
}

interface Perfil {
  id_profile: number;
  name: string;
}

const IDENTIFIER_TYPES = ["CC", "CE", "NIT", "PASAPORTE"];
const STATUS_OPTIONS = [
  { value: 1, label: "Activo" },
  { value: 0, label: "Inactivo" },
];

export default function CandidatosPage() {
  const [carpetas, setCarpetas] = useState<Carpeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [candidateFilter, setCandidateFilter] = useState("");
  const [candidateDialogOpen, setCandidateDialogOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<AdminMenuOption>("candidato");
  const [positions, setPositions] = useState<Position[]>([]);
  const [profiles, setProfiles] = useState<Perfil[]>([]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editCarpeta, setEditCarpeta] = useState<Carpeta | null>(null);
  const [editFormData, setEditFormData] = useState({
    nombre: "",
    cedula: "",
    cargo: "",
    tipoDocumento: "",
    tipoPersonal: "",
    celular: "",
    email: "",
    estado: "",
    password: "",
  });
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);

  // Estado para el select de estado
  const [candidateStatusOptions, setCandidateStatusOptions] = useState<{ id_candidate_status: number, status: string }[]>([]);

  const handleDeleteCarpeta = async (carpeta: Carpeta) => {
    console.log(`[handleDeleteCarpeta] FUNCIÓN LLAMADA - Candidato:`, carpeta);

    if (!confirm("¿Seguro que deseas eliminar este candidato?")) {
      console.log(`[handleDeleteCarpeta] Usuario canceló la eliminación`);
      return;
    }

    setErrorMsg(null);
    console.log(`[handleDeleteCarpeta] Iniciando eliminación del candidato ID: ${carpeta.id}`);

    try {
      if (!token) throw new Error("No hay token");
      await eliminarCandidato(carpeta.id, token);
      setCarpetas(carpetas => carpetas.filter(c => c.id !== carpeta.id));
      console.log(`[handleDeleteCarpeta] Candidato ${carpeta.id} eliminado exitosamente`);
    } catch (error) {
      let msg = "Error al eliminar candidato";
      console.error(`[handleDeleteCarpeta] Error eliminando candidato ${carpeta.id}:`, error);

      if (typeof error === "object" && error !== null && "message" in error) {
        msg = (error as any).message;

        if (msg.includes("ELIMINAR_CANDIDATO:")) {
          msg = msg.replace("ELIMINAR_CANDIDATO: ", "");
        }
      }

      console.error(`[handleDeleteCarpeta] Error final mostrado al usuario:`, msg);
      setErrorMsg(msg);
      setErrorDialogOpen(true);
    }
  };

  const { data: session } = useSession();
  const token = (session as { accessToken?: string })?.accessToken;

  useEffect(() => {
    if (!token) return;
    const fetchStatus = async () => {
      try {
        const res = await obtenerCandidateStatus(token);
        const statusList = Array.isArray(res) ? res : res.data;
        console.log("[Estados obtenidos desde endpoint]", statusList);
        setCandidateStatusOptions(statusList || []);
      } catch {
        setCandidateStatusOptions([]);
      }
    };
    fetchStatus();
  }, [token]);

  const openEditCarpetaDialog = (carpeta: Carpeta) => {
    // Buscar el id correspondiente al nombre del estado
    const statusObj = candidateStatusOptions.find(opt => opt.status === carpeta.estado);
    setEditCarpeta(carpeta);
    setEditFormData({
      nombre: carpeta.nombre,
      cedula: carpeta.cedula,
      cargo: carpeta.cargo,
      tipoDocumento: carpeta.tipoDocumento,
      tipoPersonal: carpeta.tipoPersonal,
      celular: carpeta.celular,
      email: carpeta.email,
      estado: statusObj ? String(statusObj.id_candidate_status) : "",
      password: "",
    });
    setEditDialogOpen(true);
    setErrorMsg(null);
  };

  const handleEditCarpeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!editCarpeta) return;
    try {
      if (!token) throw new Error("No hay token");
      // Modificamos el estado y la contraseña si se ingresó
      const patchData: any = {
        candidate_status: Number(editFormData.estado),
      };
      if (editFormData.password && editFormData.password.trim() !== "") {
        patchData.password = editFormData.password;
      }
      await actualizarCandidato(editCarpeta.id, patchData, token);

      const candidatos = await obtenerCandidatos(token);
      let listaCandidatos = [];
      if (Array.isArray(candidatos)) {
        listaCandidatos = candidatos;
      } else if (candidatos && Array.isArray(candidatos.data)) {
        listaCandidatos = candidatos.data;
      } else if (candidatos && Array.isArray(candidatos.results)) {
        listaCandidatos = candidatos.results;
      } else {
        listaCandidatos = [];
      }
      const carpetasAdaptadas = listaCandidatos.map((candidato: any) => ({
        id: candidato.id_candidate?.toString() || candidato.id?.toString() || "",
        nombre: candidato.name || "",
        cedula: candidato.identifier || "",
        cargo: candidato.position?.name || "",
        tipoDocumento: candidato.identifier_type || "",
        tipoPersonal: candidato.profile?.name || "",
        fechaCreacion: candidato.creation_date ? new Date(candidato.creation_date).toLocaleDateString("es-ES") : "",
        celular: candidato.phone || "",
        email: candidato.email || "",
        estado: candidato.candidate_status?.status || (candidato.candidate_status === 1 ? "Activo" : "Inactivo"),
        enlace: `/repositorio/${candidato.id_candidate || candidato.id}`,
      }));
      setCarpetas(carpetasAdaptadas);
      setEditDialogOpen(false);
      setEditCarpeta(null);
    } catch (err: any) {
      let msg = "Error actualizando candidato";
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message);
          if (parsed && parsed.message) msg = parsed.message;
        } catch {
          msg = err.message;
        }
      }
      setErrorMsg(msg);
    }
  };

  // Form state
  const [formData, setFormData] = useState({
    campo1: "",
    campo2: "",
    cargo: "",
    tipoDocumento: "",
    tipoPersonal: "",
    celular: "",
    email: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const [candidatos, cargos, perfiles] = await Promise.all([
          obtenerCandidatos(token),
          obtenerCargos(token),
          obtenerPerfiles(token),
        ]);
        setPositions(Array.isArray(cargos) ? cargos : cargos.data || []);
        setProfiles(Array.isArray(perfiles) ? perfiles : perfiles.data || []);
        let listaCandidatos = [];
        if (Array.isArray(candidatos)) {
          listaCandidatos = candidatos;
        } else if (candidatos && Array.isArray(candidatos.data)) {
          listaCandidatos = candidatos.data;
        } else if (candidatos && Array.isArray(candidatos.results)) {
          listaCandidatos = candidatos.results;
        } else {
          listaCandidatos = [];
        }
        const carpetasAdaptadas = listaCandidatos.map((candidato: any) => ({
          id: candidato.id_candidate?.toString() || candidato.id?.toString() || "",
          nombre: candidato.name || "",
          cedula: candidato.identifier || "",
          cargo: candidato.position?.name || "",
          tipoDocumento: candidato.identifier_type || "",
          tipoPersonal: candidato.profile?.name || "",
          fechaCreacion: candidato.creation_date ? new Date(candidato.creation_date).toLocaleDateString("es-ES") : "",
          celular: candidato.phone || "",
          email: candidato.email || "",
          estado: candidato.candidate_status?.status || (candidato.candidate_status === 1 ? "Activo" : "Inactivo"),
          enlace: `/subida`,
        }));
        setCarpetas(carpetasAdaptadas);
      } catch {
        setCarpetas([]);
        setPositions([]);
        setProfiles([]);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchData();
  }, [token]);

  const openCreateCandidateDialog = () => {
    setFormData({
      campo1: "",
      campo2: "",
      cargo: "",
      tipoDocumento: "",
      tipoPersonal: "",
      celular: "",
      email: "",
    });
    setCandidateDialogOpen(true);
    setErrorMsg(null);
  };

  const handleSaveCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(`[handleSaveCandidate] INICIANDO CREACIÓN DE CANDIDATO`);
    setErrorMsg(null);
    if (!formData.campo1.trim() || !formData.campo2.trim() || !formData.cargo || !formData.tipoPersonal) return;

    try {
      if (!token) throw new Error("No hay token");

      console.log(`[handleSaveCandidate] Verificando si candidato existe: ${formData.campo2}`);
      // Verificar si el candidato ya existe antes de intentar crear
      const candidatoExiste = await verificarCandidatoExistente(formData.campo2, token);
      if (candidatoExiste) {
        console.log(`[handleSaveCandidate] Candidato ya existe, mostrando error`);
        setErrorMsg("Error: Ya existe un candidato con esta identificación. No se puede crear duplicados.");
        setErrorDialogOpen(true);
        return;
      }

      console.log(`[handleSaveCandidate] Candidato no existe, procediendo con creación`);
      const idPosition = positions.find((cargo) => cargo.name === formData.cargo)?.id_position;
      const idProfile = profiles.find((perfil) => perfil.name === formData.tipoPersonal)?.id_profile;
      if (!idPosition || !idProfile) {
        setErrorMsg("Error: No se pudo encontrar el ID del cargo o perfil seleccionado.");
        setErrorDialogOpen(true);
        return;
      }
      const payload = {
        candidateData: {
          name: formData.campo1,
          identifier: formData.campo2,
          identifier_type: formData.tipoDocumento,
          email: formData.email,
          phone: formData.celular,
          profile: idProfile,
          position: idPosition
        }
      };

      console.log("[handleSaveCandidate] Creando folder con payload:", payload);
      await crearFolder(payload, token);
      // Refrescar lista
      const candidatos = await obtenerCandidatos(token);
      let listaCandidatos = [];
      if (Array.isArray(candidatos)) {
        listaCandidatos = candidatos;
      } else if (candidatos && Array.isArray(candidatos.data)) {
        listaCandidatos = candidatos.data;
      } else if (candidatos && Array.isArray(candidatos.results)) {
        listaCandidatos = candidatos.results;
      } else {
        listaCandidatos = [];
      }
      const carpetasAdaptadas = listaCandidatos.map((candidato: any) => ({
        id: candidato.id_candidate?.toString() || candidato.id?.toString() || "",
        nombre: candidato.name || "",
        cedula: candidato.identifier || "",
        cargo: candidato.position?.name || "",
        tipoDocumento: candidato.identifier_type || "",
        tipoPersonal: candidato.profile?.name || "",
        fechaCreacion: candidato.creation_date ? new Date(candidato.creation_date).toLocaleDateString("es-ES") : "",
        celular: candidato.phone || "",
        email: candidato.email || "",
        estado: candidato.candidate_status?.status || (candidato.candidate_status === 1 ? "Activo" : "Inactivo"),
        enlace: `/repositorio/${candidato.id_candidate || candidato.id}`,
      }));
      setCarpetas(carpetasAdaptadas);
      setCandidateDialogOpen(false);
      setFormData({
        campo1: "",
        campo2: "",
        cargo: "",
        tipoDocumento: "",
        tipoPersonal: "",
        celular: "",
        email: "",
      });
    } catch (err: any) {
      let msg = "Error guardando candidato";
      console.error("[handleSaveCandidate] Error completo:", err);

      if (err instanceof Error) {
        // Si el error viene del servicio, usar el mensaje directamente
        msg = err.message;

        // Identificar de qué servicio viene el error
        if (msg.includes("CREAR_FOLDER:")) {
          msg = msg.replace("CREAR_FOLDER: ", "Error al crear carpeta: ");
        } else if (msg.includes("ELIMINAR_CANDIDATO:")) {
          msg = msg.replace("ELIMINAR_CANDIDATO: ", "Error al eliminar candidato: ");
          console.error("[handleSaveCandidate] ERROR EXTRAÑO: ¿Por qué se está llamando eliminar durante la creación?");
        }

        // Mensajes más específicos para errores comunes
        if (msg.includes("está asociado a una o más carpetas")) {
          msg = "Error: Este candidato ya existe y tiene carpetas asociadas. No se puede crear nuevamente.";
        } else if (msg.includes("duplicate") || msg.includes("duplicado")) {
          msg = "Error: Ya existe un candidato con esta identificación.";
        } else if (msg.includes("validation") || msg.includes("validación")) {
          msg = "Error: Los datos ingresados no son válidos. Revise la información.";
        }
      }

      console.error("[handleSaveCandidate] Error final mostrado al usuario:", msg);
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
          <AdminSideMenu active={activeMenu} onChange={setActiveMenu} />
          <div className="flex-1">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Candidatos</h2>
              </div>
              <div className="overflow-x-auto rounded-lg border" style={{ maxHeight: "530px" }}>
                <table className="min-w-full" style={{ maxHeight: "550px" }}>
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Cédula</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Cargo</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Estado</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {carpetas.map((carpeta: Carpeta, idx: number) => (
                      <tr key={carpeta.id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="px-6 py-4 text-sm text-gray-900">{carpeta.cedula}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{carpeta.nombre}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{carpeta.cargo}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{carpeta.estado}</td>
                        <td className="px-6 py-4 text-sm text-gray-900 flex gap-2">
                          <Button
                            className="btn-gh flex items-center gap-1 mr-2 px-3 py-2 text-sm"
                            size="sm"
                            onClick={() => openEditCarpetaDialog(carpeta)}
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
                  {/* Modal de edición fuera de la tabla para evitar error de hidratación */}
                  {editDialogOpen && (
                    <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Editar Candidato</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleEditCarpeta} className="space-y-4 mt-4">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Nombre</label>
                            <input
                              type="text"
                              className="border rounded px-3 py-2 w-full"
                              placeholder="Nombre completo"
                              value={editFormData.nombre}
                              onChange={e => setEditFormData(f => ({ ...f, nombre: e.target.value }))}
                              required
                              disabled
                            />
                            <div className="flex gap-2">
                              <select
                                className="border rounded px-3 py-2 w-1/3"
                                value={editFormData.tipoDocumento}
                                onChange={e => setEditFormData(f => ({ ...f, tipoDocumento: e.target.value }))}
                                disabled
                              >
                                <option value="">Tipo de documento</option>
                                <option value="Cédula de Ciudadanía">Cédula de Ciudadanía</option>
                                <option value="Pasaporte">Pasaporte</option>
                                <option value="Cédula de Extranjería">Cédula de Extranjería</option>
                                <option value="Permiso de protección temporal">Permiso de protección temporal</option>
                              </select>
                              <input
                                type="text"
                                className="border rounded px-3 py-2 w-2/3"
                                placeholder="Número de identificación"
                                value={editFormData.cedula}
                                onChange={e => setEditFormData(f => ({ ...f, cedula: e.target.value }))}
                                required
                                disabled
                              />
                            </div>
                            <input
                              type="text"
                              className="border rounded px-3 py-2 w-full"
                              placeholder="Celular"
                              value={editFormData.celular}
                              onChange={e => setEditFormData(f => ({ ...f, celular: e.target.value }))}
                              required
                              disabled
                            />
                            <input
                              type="email"
                              className="border rounded px-3 py-2 w-full"
                              placeholder="Correo electrónico"
                              value={editFormData.email}
                              onChange={e => setEditFormData(f => ({ ...f, email: e.target.value }))}
                              required
                              disabled
                            />
                            <input
                              type="password"
                              className="border rounded px-3 py-2 w-full"
                              placeholder="nueva contraseña"
                              value={editFormData.password || ""}
                              onChange={e => setEditFormData(f => ({ ...f, password: e.target.value }))}
                            />
                            <select
                              className="border rounded px-3 py-2 w-full"
                              value={editFormData.cargo}
                              onChange={e => setEditFormData(f => ({ ...f, cargo: e.target.value }))}
                              required
                              disabled
                            >
                              <option value="">Seleccione un cargo</option>
                              {positions.map(pos => (
                                <option key={pos.id_position} value={pos.name}>{pos.name}</option>
                              ))}
                            </select>
                            <select
                              className="border rounded px-3 py-2 w-full"
                              value={editFormData.tipoPersonal}
                              onChange={e => setEditFormData(f => ({ ...f, tipoPersonal: e.target.value }))}
                              required
                              disabled
                            >
                              <option value="">Seleccione un perfil</option>
                              {profiles.map(per => (
                                <option key={per.id_profile} value={per.name}>{per.name}</option>
                              ))}
                            </select>
                            <label className="block text-sm font-medium text-gray-700">Estado</label>
                            <select
                              className="border rounded px-3 py-2 w-full"
                              value={editFormData.estado}
                              onChange={e => setEditFormData(f => ({ ...f, estado: e.target.value }))}
                              required
                            >
                              <option value="">Seleccione estado</option>
                              {candidateStatusOptions.map(opt => (
                                <option key={opt.id_candidate_status} value={opt.id_candidate_status}>{opt.status}</option>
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
                              onClick={() => setEditDialogOpen(false)}
                              type="button"
                            >
                              Cancelar
                            </button>
                            <button
                              className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                              type="submit"
                              disabled={!editFormData.estado}
                            >
                              Guardar
                            </button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}
                </table>
              </div>
            </div>
          </div>
        </div>
        {/* Dialogo de error */}
        <Dialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Error al eliminar candidato</DialogTitle>
            </DialogHeader>
            <div className="mb-3 p-2 text-red-700">
              {errorMsg}
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setErrorDialogOpen(false)} className="bg-[#25ABB9] text-white px-4 py-2 rounded">Aceptar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
