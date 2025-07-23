"use client"

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";
import { obtenerCandidatos, actualizarCandidato, eliminarCandidato } from "@/services/candidateService";
import { crearFolder } from "@/services/folderService";
import { Pencil, Trash2 } from "lucide-react";
import { obtenerCargos } from "@/services/positionService";
import { obtenerPerfiles } from "@/services/profileService";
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
  });
  const handleDeleteCarpeta = async (carpeta: Carpeta) => {
    if (!confirm("¿Seguro que deseas eliminar este candidato?")) return;
    setErrorMsg(null);
    try {
      if (!token) throw new Error("No hay token");
      await eliminarCandidato(carpeta.id, token);
      setCarpetas(carpetas => carpetas.filter(c => c.id !== carpeta.id));
    } catch {
      setErrorMsg("No se puede eliminar el candidato.");
    }
  };

  const openEditCarpetaDialog = (carpeta: Carpeta) => {
    setEditCarpeta(carpeta);
    setEditFormData({
      nombre: carpeta.nombre,
      cedula: carpeta.cedula,
      cargo: carpeta.cargo,
      tipoDocumento: carpeta.tipoDocumento,
      tipoPersonal: carpeta.tipoPersonal,
      celular: carpeta.celular,
      email: carpeta.email,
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
      const idPosition = positions.find((cargo) => cargo.name === editFormData.cargo)?.id_position;
      const idProfile = profiles.find((perfil) => perfil.name === editFormData.tipoPersonal)?.id_profile;
      if (!idPosition || !idProfile) {
        setErrorMsg("Error: No se pudo encontrar el ID del cargo o perfil seleccionado.");
        return;
      }
      const patchData = {
        name: editFormData.nombre,
        identifier: editFormData.cedula,
        identifier_type: editFormData.tipoDocumento,
        email: editFormData.email,
        phone: editFormData.celular,
        profile: String(idProfile),
        position: String(idPosition)
      };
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

  const { data: session } = useSession();
  const token = (session as { accessToken?: string })?.accessToken;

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
          enlace: `/repositorio/${candidato.id_candidate || candidato.id}`,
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
    setErrorMsg(null);
    if (!formData.campo1.trim() || !formData.campo2.trim() || !formData.cargo || !formData.tipoPersonal) return;
    try {
      if (!token) throw new Error("No hay token");
      const idPosition = positions.find((cargo) => cargo.name === formData.cargo)?.id_position;
      const idProfile = profiles.find((perfil) => perfil.name === formData.tipoPersonal)?.id_profile;
      if (!idPosition || !idProfile) {
        setErrorMsg("Error: No se pudo encontrar el ID del cargo o perfil seleccionado.");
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
                <Dialog open={candidateDialogOpen} onOpenChange={setCandidateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      style={{ backgroundColor: "#25ABB9" }}
                      className="text-white"
                      onClick={openCreateCandidateDialog}
                    >
                      Crear Candidato
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Crear Candidato</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSaveCandidate} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Nombre</label>
                        <input
                          type="text"
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Nombre completo"
                          value={formData.campo1}
                          onChange={e => setFormData(f => ({ ...f, campo1: e.target.value }))}
                          required
                        />
                        <div className="flex gap-2">
                          <select
                            className="border rounded px-3 py-2 w-1/3"
                            value={formData.tipoDocumento}
                            onChange={e => setFormData(f => ({ ...f, tipoDocumento: e.target.value }))}
                          >
                            <option value="">Tipo de documento</option>
                            <option value="Cédula de Ciudadanía">Cédula de Ciudadanía</option>
                            <option value="Pasaporte">Pasaporte</option>
                            <option value="Cédula de Extranjería">Cédula de Extranjería</option>
                          </select>
                          <input
                            type="text"
                            className="border rounded px-3 py-2 w-2/3"
                            placeholder="Número de identificación"
                            value={formData.campo2}
                            onChange={e => setFormData(f => ({ ...f, campo2: e.target.value }))}
                            required
                          />
                        </div>
                        <input
                          type="text"
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Celular"
                          value={formData.celular}
                          onChange={e => setFormData(f => ({ ...f, celular: e.target.value }))}
                          required
                        />
                        <input
                          type="email"
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Correo electrónico"
                          value={formData.email}
                          onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                          required
                        />
                        <select
                          className="border rounded px-3 py-2 w-full"
                          value={formData.cargo}
                          onChange={e => setFormData(f => ({ ...f, cargo: e.target.value }))}
                          required
                        >
                          <option value="">Seleccione un cargo</option>
                          {positions.map(pos => (
                            <option key={pos.id_position} value={pos.name}>{pos.name}</option>
                          ))}
                        </select>
                        <select
                          className="border rounded px-3 py-2 w-full"
                          value={formData.tipoPersonal}
                          onChange={e => setFormData(f => ({ ...f, tipoPersonal: e.target.value }))}
                          required
                        >
                          <option value="">Seleccione un perfil</option>
                          {profiles.map(per => (
                            <option key={per.id_profile} value={per.name}>{per.name}</option>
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
                          onClick={() => setCandidateDialogOpen(false)}
                          type="button"
                        >
                          Cancelar
                        </button>
                        <button
                          className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                          type="submit"
                          disabled={
                            !formData.campo1.trim() ||
                            !formData.campo2.trim() ||
                            !formData.cargo ||
                            !formData.tipoPersonal
                          }
                        >
                          Guardar
                        </button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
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
                        {/* Dialogo de edición */}
                        {editCarpeta && editCarpeta.id === carpeta.id && (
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
                                  />
                                  <div className="flex gap-2">
                                    <select
                                      className="border rounded px-3 py-2 w-1/3"
                                      value={editFormData.tipoDocumento}
                                      onChange={e => setEditFormData(f => ({ ...f, tipoDocumento: e.target.value }))}
                                    >
                                      <option value="">Tipo de documento</option>
                                      <option value="Cédula de Ciudadanía">Cédula de Ciudadanía</option>
                                      <option value="Pasaporte">Pasaporte</option>
                                      <option value="Cédula de Extranjería">Cédula de Extranjería</option>
                                    </select>
                                    <input
                                      type="text"
                                      className="border rounded px-3 py-2 w-2/3"
                                      placeholder="Número de identificación"
                                      value={editFormData.cedula}
                                      onChange={e => setEditFormData(f => ({ ...f, cedula: e.target.value }))}
                                      required
                                    />
                                  </div>
                                  <input
                                    type="text"
                                    className="border rounded px-3 py-2 w-full"
                                    placeholder="Celular"
                                    value={editFormData.celular}
                                    onChange={e => setEditFormData(f => ({ ...f, celular: e.target.value }))}
                                    required
                                  />
                                  <input
                                    type="email"
                                    className="border rounded px-3 py-2 w-full"
                                    placeholder="Correo electrónico"
                                    value={editFormData.email}
                                    onChange={e => setEditFormData(f => ({ ...f, email: e.target.value }))}
                                    required
                                  />
                                  <select
                                    className="border rounded px-3 py-2 w-full"
                                    value={editFormData.cargo}
                                    onChange={e => setEditFormData(f => ({ ...f, cargo: e.target.value }))}
                                    required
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
                                  >
                                    <option value="">Seleccione un perfil</option>
                                    {profiles.map(per => (
                                      <option key={per.id_profile} value={per.name}>{per.name}</option>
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
                                    disabled={
                                      !editFormData.nombre.trim() ||
                                      !editFormData.cedula.trim() ||
                                      !editFormData.cargo ||
                                      !editFormData.tipoPersonal
                                    }
                                  >
                                    Guardar
                                  </button>
                                </div>
                              </form>
                            </DialogContent>
                          </Dialog>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
