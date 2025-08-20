"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Sidebar from "@/components/sidebar";
import { useSession } from "next-auth/react";
import { obtenerDocumentosPorFolder } from "@/services/folderService";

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
  const { data: session } = useSession();
  const params = useParams();
  const folderId = params.folderId as string;

  const [documents, setDocuments] = useState<Document[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocumentos = async () => {
      const token = (session as { accessToken?: string })?.accessToken;
      if (!token || !folderId) return;
      try {
        const docs = await obtenerDocumentosPorFolder(folderId, token);
        if (Array.isArray(docs)) {
          setDocuments(docs);
        } else if (docs && docs.data && Array.isArray(docs.data)) {
          setDocuments(docs.data);
        } else if (docs && docs.documents && Array.isArray(docs.documents)) {
          setDocuments(docs.documents);
        } else {
          setDocuments([]);
        }
      } catch {
        setDocuments([]);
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
                        onClick={() => setCurrent(idx)}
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
                    <button className="w-full py-2 rounded bg-green-500 text-white font-semibold hover:bg-green-600">Aceptar</button>
                    <button className="w-full py-2 rounded bg-yellow-500 text-white font-semibold hover:bg-yellow-600">Refrendar</button>
                    <button className="w-full py-2 rounded bg-red-500 text-white font-semibold hover:bg-red-600">Salir</button>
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
