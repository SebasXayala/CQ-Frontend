"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Sidebar from "@/components/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Check, RefreshCw, LogOut } from "lucide-react";
import { CheckCircle } from "lucide-react";
import { useSession } from "next-auth/react";
import { obtenerDocumentosPorFolder, obtenerFolderPorId } from "@/services/folderService";
import { aceptarDocumento } from "@/services/documentActionsService";
import { refrendarDocumento } from "@/services/documentActionsService";
import { finalizarRevision } from "@/services/documentActionsService";
import { rechazarCandidato } from "@/services/documentActionsService";
import { useRouter } from "next/navigation";

interface Document {
  id_document: number;
  document_name: string;
  id_document_status: number;
  id_folder: number;
  document_url: string;
  modification_date: string;
  status?: {
    id: number;
    name: string;
    description: string;
  };
}

export default function Carrusel() {
  const router = useRouter();
  const [refrendarLoading, setRefrendarLoading] = useState(false);
  const [refrendarError, setRefrendarError] = useState<string | null>(null);
  const [refrendarSuccess, setRefrendarSuccess] = useState(false);
  const [refrendarStatus, setRefrendarStatus] = useState("");
  const [refrendarDesc, setRefrendarDesc] = useState("");
  const [showRefrendarModal, setShowRefrendarModal] = useState(false);
  const { data: session } = useSession();
  const params = useParams();
  const folderId = params.folderId as string;

  const [documents, setDocuments] = useState<Document[]>([]);
  const [idCandidate, setIdCandidate] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [finalizarLoading, setFinalizarLoading] = useState(false);
  const [finalizarError, setFinalizarError] = useState<string | null>(null);
  const [finalizarSuccess, setFinalizarSuccess] = useState(false);
  const [aceptarLoading, setAceptarLoading] = useState(false);
  const [aceptarError, setAceptarError] = useState<string | null>(null);
  const [aceptarSuccess, setAceptarSuccess] = useState(false);
  const [rechazarLoading, setRechazarLoading] = useState(false);
  const [rechazarError, setRechazarError] = useState<string | null>(null);
  const [rechazarSuccess, setRechazarSuccess] = useState(false);

  useEffect(() => {
    const fetchDocumentos = async () => {
      const token = (session as { accessToken?: string })?.accessToken;
      if (!token || !folderId) return;
      try {
        const docs = await obtenerDocumentosPorFolder(folderId, token);
        console.log('obtenerDocumentosPorFolder response:', docs);
        // Extraer id_candidate si existe en docs.folder_info
        if (docs && docs.folder_info && typeof docs.folder_info.id_candidate === 'number') {
          setIdCandidate(docs.folder_info.id_candidate);
        } else {
          setIdCandidate(null);
        }
        if (Array.isArray(docs)) {
          setDocuments(docs);
        } else if (docs && docs.data && Array.isArray(docs.data)) {
          setDocuments(docs.data);
        } else if (docs && docs.documents && Array.isArray(docs.documents)) {
          setDocuments(docs.documents);
        } else {
          setDocuments([]);
        }
      } catch (err) {
        console.error('obtenerDocumentosPorFolder error:', err);
        setDocuments([]);
        setIdCandidate(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDocumentos();
  }, [session, folderId]);

  const handlePrev = () => setCurrent((prev) => (prev === 0 ? documents.length - 1 : prev - 1));
  const handleNext = () => setCurrent((prev) => (prev === documents.length - 1 ? 0 : prev + 1));

  const getFileType = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "bmp", "webp"].includes(ext || "")) return "image";
    if (["pdf"].includes(ext || "")) return "pdf";
    return "other";
  };

  // ...existing code...
  const handleAceptar = async () => {
    setAceptarLoading(true);
    setAceptarError(null);
    setAceptarSuccess(false);
    const token = (session as { accessToken?: string })?.accessToken;
    const doc = documents[current];
    if (!token || !doc?.id_document) {
      setAceptarError("No se encontró el token o el documento");
      setAceptarLoading(false);
      return;
    }
    try {
      const res = await aceptarDocumento({ id_document: doc.id_document, token });
      setAceptarSuccess(true);
      // Refrescar documentos para actualizar el estado
      const docs = await obtenerDocumentosPorFolder(folderId, token);
      if (Array.isArray(docs)) {
        setDocuments(docs);
      } else if (docs && docs.data && Array.isArray(docs.data)) {
        setDocuments(docs.data);
      } else if (docs && docs.documents && Array.isArray(docs.documents)) {
        setDocuments(docs.documents);
      }
    } catch (err: any) {
      setAceptarError(err.message || "Error al aceptar documento");
    } finally {
      setAceptarLoading(false);
    }
  };
  
  const handleRechazar = async () => {
    setRechazarLoading(true);
    setRechazarError(null);
    setRechazarSuccess(false);
    const token = (session as { accessToken?: string })?.accessToken;
    if (!token || typeof token !== "string") {
      setRechazarError("No se encontró el token de autenticación");
      setRechazarLoading(false);
      return;
    }
    if (!idCandidate) {
      setRechazarError("No se encontró el id del candidato en la carpeta");
      setRechazarLoading(false);
      return;
    }
    try {
      const res = await rechazarCandidato(idCandidate.toString(), token);
      console.log('rechazarCandidato response:', res);
      setRechazarSuccess(true);
      
      // Redireccionar a la ventana de selección después de 2 segundos
      setTimeout(() => {
        router.push('/seleccion');
      }, 2000);
    } catch (err: any) {
      setRechazarError(err.message || "Error al rechazar candidato");
    } finally {
      setRechazarLoading(false);
    }
  };

  const handleFinalizar = async () => {
    setFinalizarLoading(true);
    setFinalizarError(null);
    setFinalizarSuccess(false);
    const token = (session as { accessToken?: string })?.accessToken;
    if (!token || typeof token !== "string") {
      setFinalizarError("No se encontró el token de autenticación");
      setFinalizarLoading(false);
      return;
    }
    if (!idCandidate) {
      setFinalizarError("No se encontró el id del candidato en la carpeta");
      setFinalizarLoading(false);
      return;
    }
    try {
      const res = await finalizarRevision(idCandidate.toString(), token);
      console.log('finalizarRevision response:', res);
      setFinalizarSuccess(true);
      
      // Redireccionar a la ventana de selección después de 2 segundos
      setTimeout(() => {
        router.push('/seleccion');
      }, 2000);
    } catch (err: any) {
      setFinalizarError(err.message || "Error al finalizar revisión");
    } finally {
      setFinalizarLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-[url('/assets/fondo_1_2.jpg')] bg-cover bg-center">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex flex-col items-center justify-center min-h-[80vh]">
          <div className="bg-white p-6 rounded-lg shadow-sm border w-full max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold mb-6 text-gray-900">Carrusel de Documentos</h1>
            {loading ? (
              <p>Cargando documentos...</p>
            ) : documents.length === 0 ? (
              <p>No hay documentos subidos.</p>
            ) : (
              <div className="w-full flex flex-row gap-0 items-start">
                {/* Documento principal */}
                <div className="flex-1 flex flex-col items-center justify-center bg-white p-4">
                  <div className="w-full h-[600px] flex items-center justify-center border rounded bg-gray-100 shadow">
                    {getFileType(documents[current].document_name) === "image" ? (
                      <img
                        src={documents[current].document_url}
                        alt={documents[current].document_name}
                        className="h-full w-full object-contain"
                      />
                    ) : getFileType(documents[current].document_name) === "pdf" ? (
                      <div className="w-full h-full flex items-center justify-center" style={{ background: '#fff', borderRadius: '8px', overflow: 'hidden' }}>
                        <iframe
                          src={documents[current].document_url}
                          title={documents[current].document_name}
                          className="w-full h-full"
                          style={{ height: "100%", width: "100%", border: "none" }}
                        />
                      </div>
                    ) : (
                      <a
                        href={documents[current].document_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline"
                      >
                        Descargar documento
                      </a>
                    )}
                  </div>
                </div>
                {/* Barra lateral derecha */}
                <div className="w-[260px] flex flex-col items-center gap-4 bg-gray-50 p-4 border-l h-[600px]">
                  {/* Miniaturas/nombres de documentos */}
                  <div className="flex flex-col gap-2 w-full overflow-y-auto">
                    {documents.map((doc, idx) => (
                      <button
                        key={doc.id_document}
                        onClick={() => {
                          // Siempre usar el id_folder para navegación o acciones de carpeta
                          setCurrent(idx);
                          // Si necesitas navegar o actualizar el folderId, usa doc.id_folder
                          // Ejemplo: setFolderId(doc.id_folder) si tienes ese estado
                        }}
                        className={`flex items-center gap-2 px-2 py-2 rounded hover:bg-gray-200 transition-colors w-full ${current === idx ? 'bg-[#e6f7fa] font-bold' : ''}`}
                      >
                        {getFileType(doc.document_name) === "image" ? (
                          <img src={doc.document_url} alt={doc.document_name} className="w-8 h-8 object-cover rounded" />
                        ) : getFileType(doc.document_name) === "pdf" ? (
                          <span className="w-8 h-8 flex items-center justify-center bg-gray-300 rounded text-xs">PDF</span>
                        ) : (
                          <span className="w-8 h-8 flex items-center justify-center bg-gray-300 rounded text-xs">DOC</span>
                        )}
                        <span className="truncate text-left">{doc.document_name}</span>
                      </button>
                    ))}
                  </div>
                  {/* Estado del documento seleccionado en la barra lateral */}
                  <div className="w-full flex justify-center mt-2">
                    <div className="w-full flex flex-col items-center">
                      <span className="px-4 py-2 rounded bg-blue-100 text-blue-800 font-semibold">
                        Estado: {documents[current]?.status?.name ? documents[current].status.name : "Sin estado"}
                      </span>
                      {documents[current]?.status?.description && (
                        <span className="mt-1 text-xs text-gray-600 text-center">
                          {documents[current].status.description}
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Paginación simple */}
                  <div className="flex gap-2 mt-4">
                    <button onClick={handlePrev} className="px-2 py-1 rounded bg-gray-200 hover:bg-gray-300">&#60;</button>
                    <span className="px-2 py-1">{current + 1} / {documents.length}</span>
                    <button onClick={handleNext} className="px-2 py-1 rounded bg-gray-200 hover:bg-gray-300">&#62;</button>
                  </div>
                  {/* Botones de acción */}
                  <div className="flex flex-col gap-2 mt-6 w-full">
                    <button
                      className="flex items-center justify-center gap-2 w-full py-2 rounded bg-[#25ABB9] text-white font-semibold hover:bg-[#1e8e9b] transition"
                      onClick={handleAceptar}
                      disabled={aceptarLoading}
                      style={{ marginTop: 0 }}
                    >
                      <Check size={20} />
                      {aceptarLoading ? "Aceptando..." : "Aceptar"}
                    </button>
                    {aceptarError && (
                      <span className="text-red-600 text-xs mt-2">{aceptarError}</span>
                    )}
                    {aceptarSuccess && (
                      <span className="text-green-600 text-xs mt-2">¡Documento aceptado correctamente!</span>
                    )}
                    <Dialog open={showRefrendarModal} onOpenChange={setShowRefrendarModal}>
                      <DialogTrigger asChild>
                        <button className="flex items-center justify-center gap-2 w-full py-2 rounded bg-[#FFB300] text-white font-semibold hover:bg-[#FFA000] transition">
                          <RefreshCw size={20} />
                          Refrendar
                        </button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Crear Nuevo Estado</DialogTitle>
                        </DialogHeader>
                        <form className="space-y-4 mt-4">
                          <div className="space-y-2">
                            <input
                              type="text"
                              className="border rounded px-3 py-2 w-full bg-gray-100 text-gray-700"
                              placeholder="Nombre del estado"
                              value="Refrendado"
                              disabled
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <textarea
                              className="border rounded px-3 py-2 w-full"
                              placeholder="Descripción"
                              value={refrendarDesc}
                              onChange={e => setRefrendarDesc(e.target.value)}
                              rows={3}
                              required
                            />
                          </div>
                          <div className="flex justify-end gap-2 pt-2">
                            <button
                              className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                              onClick={() => setShowRefrendarModal(false)}
                              type="button"
                            >
                              Cancelar
                            </button>
                            <button
                              className="bg-[#25ABB9] text-white px-4 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                              type="button"
                              onClick={async () => {
                                setRefrendarLoading(true);
                                setRefrendarError(null);
                                setRefrendarSuccess(false);
                                const token = (session as { accessToken?: string })?.accessToken;
                                const doc = documents[current];
                                if (!token || !doc?.id_document) {
                                  setRefrendarError("No se encontró el token o el documento");
                                  setRefrendarLoading(false);
                                  return;
                                }
                                try {
                                  await refrendarDocumento({ id_document: doc.id_document, descripcion: refrendarDesc, token });
                                  setRefrendarSuccess(true);
                                  // Refrescar documentos para actualizar el estado
                                  const docs = await obtenerDocumentosPorFolder(folderId, token);
                                  if (Array.isArray(docs)) {
                                    setDocuments(docs);
                                  } else if (docs && docs.data && Array.isArray(docs.data)) {
                                    setDocuments(docs.data);
                                  } else if (docs && docs.documents && Array.isArray(docs.documents)) {
                                    setDocuments(docs.documents);
                                  }
                                  setShowRefrendarModal(false);
                                  setRefrendarStatus("");
                                  setRefrendarDesc("");
                                } catch (err: any) {
                                  setRefrendarError(err.message || "Error al refrendar documento");
                                } finally {
                                  setRefrendarLoading(false);
                                }
                              }}
                              disabled={refrendarLoading || !refrendarDesc.trim()}
                            >
                              {refrendarLoading ? "Refrendando..." : "Guardar"}
                            </button>
                          </div>
                          {refrendarError && (
                            <div className="text-red-600 text-xs mt-2">{refrendarError}</div>
                          )}
                          {refrendarSuccess && (
                            <div className="text-green-600 text-xs mt-2">¡Documento refrendado correctamente!</div>
                          )}
                        </form>
                      </DialogContent>
                    </Dialog>
                    <button
                      className="flex items-center justify-center gap-2 w-full py-2 rounded bg-[#DC2626] text-white font-semibold hover:bg-[#B91C1C] transition"
                      onClick={handleRechazar}
                      disabled={rechazarLoading}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      {rechazarLoading ? "Rechazando..." : "Rechazar"}
                    </button>
                    {rechazarError && (
                      <span className="text-red-600 text-xs mt-2">{rechazarError}</span>
                    )}
                    {rechazarSuccess && (
                      <span className="text-green-600 text-xs mt-2">¡Candidato rechazado correctamente!</span>
                    )}
                    <button
                      className="flex items-center justify-center gap-2 w-full py-2 rounded bg-[#43A047] text-white font-semibold hover:bg-[#388E3C] transition"
                      onClick={handleFinalizar}
                      disabled={finalizarLoading}
                    >
                      <CheckCircle size={20} />
                      {finalizarLoading ? "Finalizando..." : "Finalizar"}
                    </button>
                    {finalizarError && (
                      <span className="text-red-600 text-xs mt-2">{finalizarError}</span>
                    )}
                    {finalizarSuccess && (
                      <span className="text-green-600 text-xs mt-2">¡Revisión finalizada correctamente!</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
