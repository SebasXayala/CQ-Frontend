"use client"
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/sidebar";
import { useSession } from "next-auth/react";
import { obtenerDocumentosPorFolder } from "@/services/folderService";
import { Button } from "@/components/ui/button";
import DocumentModal from "@/components/DocumentModal";

interface DocumentStatus {
  id_document_status: number;
  status: string;
  description: string;
}

interface Folder {
  id_folder: number;
  id_candidate: number;
  creation_date: string;
  modification_date: string;
}

interface Document {
  id_document: number;
  document_name: string;
  id_document_status: number;
  id_folder: number;
  document_url: string;
  modification_date: string;
  documentStatus?: DocumentStatus;
  folder: Folder;
}

export default function DocumentosPage() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const folderId = params.folderId as string;
  
  const [documentos, setDocumentos] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);

  useEffect(() => {
    const fetchDocumentos = async () => {
      const token = (session as { accessToken?: string })?.accessToken;
      if (!token || !folderId) return;
      
      try {
        const docs = await obtenerDocumentosPorFolder(folderId, token);
        console.log("Respuesta de la API:", docs);
        
        // Verificar si la respuesta es un array o si está dentro de alguna propiedad
        if (Array.isArray(docs)) {
          setDocumentos(docs);
        } else if (docs && docs.data && Array.isArray(docs.data)) {
          setDocumentos(docs.data);
        } else if (docs && docs.documents && Array.isArray(docs.documents)) {
          setDocumentos(docs.documents);
        } else {
          console.error("La respuesta no es un array:", docs);
          setDocumentos([]);
        }
      } catch (error) {
        console.error("Error obteniendo documentos:", error);
        setDocumentos([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDocumentos();
  }, [session, folderId]);

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'pdf':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#fff" className="w-8 h-8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        );
      case 'doc':
      case 'docx':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#fff" className="w-8 h-8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 18H3.75c-.621 0-1.125-.504-1.125-1.125V13.5c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v6.75a1.125 1.125 0 01-1.125 1.125z" />
          </svg>
        );
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#fff" className="w-8 h-8">
            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Z" />
          </svg>
        );
      case 'xls':
      case 'xlsx':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#fff" className="w-8 h-8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621.504-1.125 1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125" />
          </svg>
        );
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#fff" className="w-8 h-8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5-3H12M8.25 12h2.25" />
          </svg>
        );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'aprobado':
        return 'bg-green-100 text-green-800';
      case 'rechazado':
        return 'bg-red-100 text-red-800';
      case 'en espera':
        return 'bg-yellow-100 text-yellow-800';
      case 'sin estado':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Sin fecha';
    try {
      return new Date(dateString).toLocaleDateString("es-ES", {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Fecha inválida';
    }
  };

  const handleDocumentClick = (document: Document) => {
    setSelectedDocument(document);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedDocument(null);
  };

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="mb-6 flex items-center gap-4">
          <Button 
            variant="outline" 
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Volver
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Documentos de la Carpeta</h1>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border min-h-[400px]">
          {loading ? (
            <div className="text-gray-500">Cargando documentos...</div>
          ) : !Array.isArray(documentos) || documentos.length === 0 ? (
            <div className="text-gray-500">No hay documentos disponibles en esta carpeta.</div>
          ) : (
            <>
              <div className="mb-4 text-sm text-gray-600">
                {documentos.length} documento{documentos.length !== 1 ? 's' : ''} encontrado{documentos.length !== 1 ? 's' : ''}
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {documentos.map((documento) => (
                  <div
                    key={documento.id_document}
                    className="flex flex-col items-center bg-gray-50 border border-gray-200 rounded-lg p-4 shadow hover:shadow-md transition-shadow cursor-pointer group"
                    onClick={() => handleDocumentClick(documento)}
                  >
                    {/* Icono del documento */}
                    <div className="w-16 h-16 bg-[#25ABB9] rounded-lg flex items-center justify-center mb-3 group-hover:bg-[#1e8a95] transition-colors">
                      {getFileIcon(documento.document_name)}
                    </div>
                    
                    {/* Nombre del documento */}
                    <div className="text-sm font-semibold text-gray-800 mb-2 text-center line-clamp-2 min-h-[2.5rem]">
                      {documento.document_name || 'Documento sin nombre'}
                    </div>
                    
                    {/* Fecha de modificación */}
                    <div className="text-xs text-gray-500 mb-2">
                      {formatDate(documento.modification_date)}
                    </div>
                    
                    {/* Estado del documento */}
                    <div className={`text-xs px-2 py-1 rounded-full ${getStatusColor(documento.documentStatus?.status || 'Sin estado')}`}>
                      {documento.documentStatus?.status || 'Sin estado'}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Modal para mostrar documentos */}
      {selectedDocument && (
        <DocumentModal
          isOpen={modalOpen}
          onClose={handleCloseModal}
          documentUrl={selectedDocument.document_url}
          documentName={selectedDocument.document_name || 'Documento'}
          documentId={selectedDocument.id_document}
        />
      )}
    </div>
  );
}
