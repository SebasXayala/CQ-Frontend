"use client"

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";
import { obtenerCandidateStatus, crearCandidateStatus, actualizarCandidateStatus, eliminarCandidateStatus } from "@/services/candidateStatusService";
import { useSession } from "next-auth/react";

interface CandidateStatus {
  id_candidate_status: number;
  status: string;
  description?: string;
}

export default function EstadoCandidatoPage() {
  const [statuses, setStatuses] = useState<CandidateStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [editStatus, setEditStatus] = useState<CandidateStatus | null>(null);
  const [editStatusName, setEditStatusName] = useState("");
  const [editStatusDescription, setEditStatusDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<AdminMenuOption>("candidato");
  const { data: session } = useSession();
  const token = (session as { accessToken?: string })?.accessToken;

  useEffect(() => {
    const fetchStatuses = async () => {
      if (!token) return;
      try {
        const data = await obtenerCandidateStatus(token);
        // Adaptar la respuesta a la estructura esperada
        const estados = Array.isArray(data)
          ? data
          : Array.isArray(data.data)
            ? data.data
            : [];
        setStatuses(estados);
      } catch {
        setStatuses([]);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchStatuses();
  }, [token]);

  const openCreateStatusDialog = () => {
    setIsEditingStatus(false);
    setEditStatus(null);
    setEditStatusName("");
    setEditStatusDescription("");
    setStatusDialogOpen(true);
    setErrorMsg(null);
  };

  const openEditStatusDialog = (status: CandidateStatus) => {
    setIsEditingStatus(true);
    setEditStatus(status);
    setEditStatusName(status.status);
    setEditStatusDescription(status.description || "");
    setStatusDialogOpen(true);
    setErrorMsg(null);
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!editStatusName.trim()) return;
    try {
      if (!token) throw new Error("No hay token");
      if (isEditingStatus && editStatus) {
        const updated = await actualizarCandidateStatus(editStatus.id_candidate_status, { status: editStatusName, description: editStatusDescription }, token);
        setStatuses(statuses =>
          statuses.map(s => s.id_candidate_status === editStatus.id_candidate_status ? { ...s, status: updated.status, description: updated.description } : s)
        );
      } else {
        const created = await crearCandidateStatus({ status: editStatusName, description: editStatusDescription }, token);
        setStatuses(prev => [...prev, created]);
      }
      setStatusDialogOpen(false);
      setEditStatus(null);
      setEditStatusName("");
      setEditStatusDescription("");
    } catch (err: any) {
      if (err?.message) {
        if (Array.isArray(err.message)) {
          setErrorMsg(err.message.join(". "));
        } else {
          setErrorMsg(err.message);
        }
      } else {
        setErrorMsg("Error guardando estado");
      }
    }
  };

  const handleDeleteStatus = async (status: CandidateStatus) => {
    if (!confirm("¿Seguro que deseas eliminar este estado?")) return;
    setErrorMsg(null);
    setErrorDialogOpen(false);
    try {
      if (!token) throw new Error("No hay token");
      await eliminarCandidateStatus(status.id_candidate_status, token);
      setStatuses(statuses => statuses.filter(s => s.id_candidate_status !== status.id_candidate_status));
    } catch (err: any) {
      let msg = "No se puede eliminar el estado porque está siendo usado en otros registros.";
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
                <h2 className="text-xl font-bold text-gray-900">Estados de Candidato</h2>
                <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      style={{ backgroundColor: "#25ABB9" }}
                      className="text-white"
                      onClick={openCreateStatusDialog}
                    >
                      Crear Estado
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>{isEditingStatus ? "Editar Estado" : "Crear Estado"}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSaveStatus} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <input
                          type="text"
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Nombre del estado"
                          value={editStatusName}
                          onChange={e => setEditStatusName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <textarea
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Descripción del estado"
                          value={editStatusDescription}
                          onChange={e => setEditStatusDescription(e.target.value)}
                          rows={3}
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
                          onClick={() => setStatusDialogOpen(false)}
                          type="button"
                        >
                          Cancelar
                        </button>
                        <button
                          className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                          type="submit"
                          disabled={!editStatusName.trim()}
                        >
                          Guardar
                        </button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              {/* Popup de error al eliminar estado */}
              <Dialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Error al eliminar estado</DialogTitle>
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
                  placeholder="Buscar estado..."
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                />
              </div>
              {loading ? (
                <p>Cargando estados...</p>
              ) : statuses.length === 0 ? (
                <p>No hay estados.</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border" style={{ maxHeight: "500px" }}>
                  <table className="min-w-full">
                    <thead className="bg-[#f5f8fa]">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Descripción</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statuses
                        .filter(status => (status.status || "").toLowerCase().includes(statusFilter.toLowerCase()))
                        .map((status, idx) => (
                          <tr key={status.id_candidate_status ?? idx}>
                            <td className="px-6 py-4 text-sm text-gray-900">{status.status}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{status.description || ""}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <Button
                                className="btn-gh flex items-center gap-1 mr-2 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => openEditStatusDialog(status)}
                              >
                                <Pencil className="w-4 h-4" /> Editar
                              </Button>
                              <Button
                                className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => handleDeleteStatus(status)}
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
