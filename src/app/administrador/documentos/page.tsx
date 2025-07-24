"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";
import { obtenerRequiredDocuments, crearRequiredDocument, modificarRequiredDocument, eliminarRequiredDocument } from "@/services/requiredDocumentsService";
import { useSession } from "next-auth/react";

interface DocumentoRequerido {
  id_required_document: number;
  name: string;
  amount: number;
}

export default function ListaDocumentosPage() {
  const [documentos, setDocumentos] = useState<DocumentoRequerido[]>([]);
  const [loading, setLoading] = useState(true);
  const [documentFilter, setDocumentFilter] = useState("");
  const [documentDialogOpen, setDocumentDialogOpen] = useState(false);
  const [isEditingDocument, setIsEditingDocument] = useState(false);
  const [editDocumento, setEditDocumento] = useState<DocumentoRequerido | null>(null);
  const [editDocumentoName, setEditDocumentoName] = useState("");
  const [editDocumentoAmount, setEditDocumentoAmount] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<AdminMenuOption>("documentos");
  const { data: session } = useSession();
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const token = (session as { accessToken?: string })?.accessToken;

  useEffect(() => {
    const fetchDocumentos = async () => {
      if (!token) return;
      try {
        const data = await obtenerRequiredDocuments(token);
        setDocumentos(Array.isArray(data) ? data : data.data || []);
      } catch {
        setDocumentos([]);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchDocumentos();
  }, [token]);

  const openCreateDocumentDialog = () => {
    setIsEditingDocument(false);
    setEditDocumento(null);
    setEditDocumentoName("");
    setEditDocumentoAmount(0);
    setDocumentDialogOpen(true);
    setErrorMsg(null);
  };

  const openEditDocumentDialog = (documento: DocumentoRequerido) => {
    setIsEditingDocument(true);
    setEditDocumento(documento);
    setEditDocumentoName(documento.name);
    setEditDocumentoAmount(documento.amount);
    setDocumentDialogOpen(true);
    setErrorMsg(null);
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFormErrors({});
    // Validar con Zod
    const documentoSchema = z.object({
      name: z.string().min(1, "El nombre es requerido"),
      amount: z.number().min(1, "La cantidad debe ser mayor a 0"),
    });
    const result = documentoSchema.safeParse({ name: editDocumentoName, amount: editDocumentoAmount });
    if (!result.success) {
      const errors: { [key: string]: string } = {};
      result.error.errors.forEach(err => {
        if (err.path[0]) errors[err.path[0]] = err.message;
      });
      setFormErrors(errors);
      return;
    }
    try {
      if (!token) throw new Error("No hay token");
      if (isEditingDocument && editDocumento) {
        await modificarRequiredDocument(editDocumento.id_required_document, { name: editDocumentoName, amount: editDocumentoAmount }, token);
      } else {
        await crearRequiredDocument({ name: editDocumentoName, amount: editDocumentoAmount }, token);
      }
      // Refrescar lista desde backend
      const data = await obtenerRequiredDocuments(token);
      setDocumentos(Array.isArray(data) ? data : data.data || []);
      setDocumentDialogOpen(false);
      setEditDocumento(null);
      setEditDocumentoName("");
      setEditDocumentoAmount(0);
    } catch (err: any) {
      // Mostrar mensaje del backend si existe
      if (err?.message) {
        // Si el mensaje es un array, mostrar todos
        if (Array.isArray(err.message)) {
          setErrorMsg(err.message.join(". "));
        } else {
          setErrorMsg(err.message);
        }
      } else {
        setErrorMsg("Error guardando documento requerido");
      }
    }
  };

  const handleDeleteDocumento = async (documento: DocumentoRequerido) => {
    if (!confirm("¿Seguro que deseas eliminar este documento requerido?")) return;
    setErrorMsg(null);
    setErrorDialogOpen(false);
    try {
      if (!token) throw new Error("No hay token");
      await eliminarRequiredDocument(documento.id_required_document, token);
      setDocumentos(documentos => documentos.filter(d => d.id_required_document !== documento.id_required_document));
    } catch (err: any) {
      // Mostrar mensaje del backend si existe
      let msg = "No se puede eliminar el documento porque está siendo usado en otros registros.";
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
                <h2 className="text-xl font-bold text-gray-900">Documentos Requeridos</h2>
                <Dialog open={documentDialogOpen} onOpenChange={setDocumentDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      style={{ backgroundColor: "#25ABB9" }}
                      className="text-white"
                      onClick={openCreateDocumentDialog}
                    >
                      Crear Documento
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>{isEditingDocument ? "Editar Documento" : "Crear Documento"}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSaveDocument} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <input
                          type="text"
                          className="border rounded px-3 py-2 w-full"
                          placeholder="Nombre del documento requerido"
                          value={editDocumentoName}
                          onChange={e => setEditDocumentoName(e.target.value)}
                          required
                        />
                        {formErrors.name && (
                          <span className="text-xs text-red-600">{formErrors.name}</span>
                        )}
                        <input
                          type="number"
                          min={1}
                          className="border rounded px-3 py-2 w-full mt-2"
                          placeholder="Cantidad"
                          value={editDocumentoAmount}
                          onChange={e => setEditDocumentoAmount(Number(e.target.value))}
                          required
                        />
                        {formErrors.amount && (
                          <span className="text-xs text-red-600">{formErrors.amount}</span>
                        )}
                      </div>
                      {errorMsg && documentDialogOpen && (
                        <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                          {errorMsg}
                        </div>
                      )}
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                          onClick={() => setDocumentDialogOpen(false)}
                          type="button"
                        >
                          Cancelar
                        </button>
                        <button
                          className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                          type="submit"
                          disabled={!editDocumentoName.trim()}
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
                  placeholder="Buscar documento..."
                  value={documentFilter}
                  onChange={e => setDocumentFilter(e.target.value)}
                />
              </div>
              {/* Popup de error al eliminar documento */}
              <Dialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Error al eliminar documento</DialogTitle>
                  </DialogHeader>
                  <div className="mb-3 p-2 text-red-700">
                    {errorMsg}
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={() => setErrorDialogOpen(false)} className="bg-[#25ABB9] text-white px-4 py-2 rounded">Aceptar</Button>
                  </div>
                </DialogContent>
              </Dialog>
              {loading ? (
                <p>Cargando documentos...</p>
              ) : documentos.length === 0 ? (
                <p>No hay documentos requeridos.</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border" style={{ maxHeight: "500px" }}>
                  <table className="min-w-full">
                    <thead className="bg-[#f5f8fa]">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Cantidad</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documentos
                        .filter(documento => documento && typeof documento.name === "string" && documento.name.toLowerCase().includes(documentFilter.toLowerCase()))
                        .map((documento, idx) => (
                          <tr key={documento.id_required_document}>
                            <td className="px-6 py-4 text-sm text-gray-900">{documento.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{documento.amount}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <Button
                                className="btn-gh flex items-center gap-1 mr-2 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => openEditDocumentDialog(documento)}
                              >
                                <Pencil className="w-4 h-4" /> Editar
                              </Button>
                              <Button
                                className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 px-3 py-2 text-sm"
                                size="sm"
                                onClick={() => handleDeleteDocumento(documento)}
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
