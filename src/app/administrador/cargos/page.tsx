"use client"

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";
import { obtenerCargos, crearCargo, modificarCargo, eliminarCargo } from "@/services/positionService";
import { useSession } from "next-auth/react";

interface Position {
  id_position: number;
  name: string;
}

export default function CargosPage() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [loadingPositions, setLoadingPositions] = useState(true);
  const [positionFilter, setPositionFilter] = useState("");
  const [positionDialogOpen, setPositionDialogOpen] = useState(false);
  const [isEditingPosition, setIsEditingPosition] = useState(false);
  const [editCargo, setEditCargo] = useState<Position | null>(null);
  const [editCargoName, setEditCargoName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<AdminMenuOption>("cargos");
  const { data: session } = useSession();
  const token = (session as { accessToken?: string })?.accessToken;

  useEffect(() => {
    const fetchPositions = async () => {
      if (!token) return;
      try {
        const data = await obtenerCargos(token);
        setPositions(Array.isArray(data) ? data : data.data || []);
      } catch {
        setPositions([]);
      } finally {
        setLoadingPositions(false);
      }
    };
    if (token) fetchPositions();
  }, [token]);

  const openCreatePositionDialog = () => {
    setIsEditingPosition(false);
    setEditCargo(null);
    setEditCargoName("");
    setPositionDialogOpen(true);
    setErrorMsg(null);
  };

  const openEditPositionDialog = (cargo: Position) => {
    setIsEditingPosition(true);
    setEditCargo(cargo);
    setEditCargoName(cargo.name);
    setPositionDialogOpen(true);
    setErrorMsg(null);
  };

  const handleSavePosition = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!editCargoName.trim()) return;
    try {
      if (!token) throw new Error("No hay token");
      if (isEditingPosition && editCargo) {
        const updated = await modificarCargo(editCargo.id_position, { name: editCargoName }, token);
        setPositions(positions =>
          positions.map(c => c.id_position === editCargo.id_position ? { ...c, name: updated.name } : c)
        );
      } else {
        const created = await crearCargo({ name: editCargoName }, token);
        setPositions(prev => [...prev, created]);
      }
      setPositionDialogOpen(false);
      setEditCargo(null);
      setEditCargoName("");
    } catch {
      setErrorMsg("Error guardando cargo");
    }
  };

  const handleDeleteCargo = async (cargo: Position) => {
    if (!confirm("¿Seguro que deseas eliminar este cargo?")) return;
    setErrorMsg(null);
    try {
      if (!token) throw new Error("No hay token");
      await eliminarCargo(cargo.id_position, token);
      setPositions(positions => positions.filter(c => c.id_position !== cargo.id_position));
    } catch {
      setErrorMsg("No se puede eliminar el cargo porque está siendo usado en otros registros.");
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
                      <DialogTitle>{isEditingPosition ? "Editar Cargo" : "Crear Cargo"}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSavePosition} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <input
                          type="text"
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Nombre del cargo"
                          value={editCargoName}
                          onChange={e => setEditCargoName(e.target.value)}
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
                          onClick={() => setPositionDialogOpen(false)}
                          type="button"
                        >
                          Cancelar
                        </button>
                        <button
                          className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                          type="submit"
                          disabled={!editCargoName.trim()}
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
                  placeholder="Buscar cargo..."
                  value={positionFilter}
                  onChange={e => setPositionFilter(e.target.value)}
                />
              </div>
              {loadingPositions ? (
                <p>Cargando cargos...</p>
              ) : positions.length === 0 ? (
                <p>No hay cargos.</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border" style={{ maxHeight: "450px" }}>
                  <table className="min-w-full">
                    <thead className="bg-[#f5f8fa]">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {positions
                        .filter(pos => pos.name.toLowerCase().includes(positionFilter.toLowerCase()))
                        .map((pos, idx) => (
                          <tr key={pos.id_position}>
                            <td className="px-6 py-4 text-sm text-gray-900">{pos.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <Button
                                className="btn-gh flex items-center gap-1 mr-2 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => openEditPositionDialog(pos)}
                              >
                                <Pencil className="w-4 h-4" /> Editar
                              </Button>
                              <Button
                                className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => handleDeleteCargo(pos)}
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
