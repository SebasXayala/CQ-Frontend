"use client"


import React, { useState, useEffect } from "react";
import { getDocumentsByProfile } from "@/services/profileDocumentsService";
import { uploadDocument } from "@/services/documentUploadService";

const fileSvg = (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-file">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const fileCheckSvg = (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-file">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <polyline points="9 14 12 17 22 7" stroke="#22c55e" fill="none" />
  </svg>
);

export default function UploadPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, boolean>>({});
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({});
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [candidateData, setCandidateData] = useState<any>(null);

  useEffect(() => {
    const loadDocuments = async () => {
      setIsLoading(true);
      try {
        // Obtener TODA la información del candidato
        const candidateStr = localStorage.getItem("candidate_data");
        const token = localStorage.getItem("candidate_token");
        
        if (!candidateStr || !token) {
          throw new Error("No hay información de sesión");
        }
        
        const candidate = JSON.parse(candidateStr);
        setCandidateData(candidate);
        
        const id_profile = candidate.profile.id_profile;
        const data = await getDocumentsByProfile(String(id_profile), token);
        // Expandir documentos según el campo amount
        const expandedDocs: any[] = [];
        data.forEach((doc: any) => {
          let amount = 1;
          if (doc.amount !== undefined && doc.amount !== null && doc.amount !== "") {
            const parsed = Number(doc.amount);
            amount = isNaN(parsed) || parsed < 1 ? 1 : parsed;
          }
          for (let i = 0; i < amount; i++) {
            expandedDocs.push({
              ...doc,
              _instance: i + 1,
              _uniqueId: `${doc.id_required_documents}_${i + 1}`
            });
          }
        });
        setDocuments(expandedDocs);
      } catch {
        setError("No se pudieron cargar los documentos requeridos");
      } finally {
        setIsLoading(false);
      }
    };
    loadDocuments();
  }, []);

  const handleFileSelect = (idx: number, file: File | null) => {
    const docId = documents[idx]._uniqueId;
    
    if (!file) {
      setFiles(prev => ({ ...prev, [docId]: null }));
      setUploadedFiles(prev => ({ ...prev, [docId]: false }));
      setUploadErrors(prev => ({ ...prev, [docId]: "" }));
      setOpenIndex(null);
      return;
    }

    // Solo actualizar el archivo seleccionado
    setFiles(prev => ({ ...prev, [docId]: file }));
    setUploadErrors(prev => ({ ...prev, [docId]: "" }));
    setOpenIndex(null);
  };

  const handleFileUpload = async (idx: number) => {
    const docId = documents[idx]._uniqueId;
    const file = files[docId];
    
    if (!file) return;

    // Verificar que tenemos la información necesaria
    if (!candidateData?.folder?.[0]?.id_folder) {
      setUploadErrors(prev => ({ ...prev, [docId]: "No se encontró el ID de la carpeta" }));
      return;
    }

    // Iniciar la subida
    setUploadingFiles(prev => ({ ...prev, [docId]: true }));

    try {
      const id_folder = candidateData.folder[0].id_folder;
      const result = await uploadDocument(file, id_folder);
      
      setUploadedFiles(prev => ({ ...prev, [docId]: true }));
      setUploadErrors(prev => ({ ...prev, [docId]: "" }));
      
    } catch (error: any) {
      setUploadErrors(prev => ({ ...prev, [docId]: error.message || "Error subiendo archivo" }));
      setUploadedFiles(prev => ({ ...prev, [docId]: false }));
    } finally {
      setUploadingFiles(prev => ({ ...prev, [docId]: false }));
    }
  };

  if (isLoading) return <div className="p-8">Cargando...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: 'url(/assets/fondo_1_2.jpg) no-repeat center center fixed', backgroundSize: 'cover' }}>
      <div className="bg-white bg-opacity-90 p-12 rounded-lg shadow-md w-full max-w-7xl">
        
        {/* Información del candidato */}
        {candidateData && (
          <div className="mb-6 p-4 bg-gray-100 rounded-lg">
            <h3 className="text-xl font-semibold mb-2" style={{ color: '#25ABB9' }}>
              Bienvenido/a, {candidateData.name}
            </h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>Email:</strong> {candidateData.email}</p>
              <p><strong>Documento:</strong> {candidateData.identifier_type} - {candidateData.identifier}</p>
              <p><strong>Cargo:</strong> {candidateData.position.name}</p>
              <p><strong>Estado:</strong> {candidateData.candidate_status.status}</p>
              {candidateData.folder && candidateData.folder.length > 0 && (
                <p><strong>ID Carpeta:</strong> {candidateData.folder[0].id_folder}</p>
              )}
            </div>
          </div>
        )}
        
        <h2 className="text-3xl font-bold mb-8 text-center" style={{ color: '#25ABB9', fontFamily: 'inherit' }}>Subida de Documentos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {documents.map((doc, idx) => {
            const docId = doc._uniqueId;
            const file = files[docId];
            const isUploaded = uploadedFiles[docId];
            const isUploading = uploadingFiles[docId];
            const uploadError = uploadErrors[docId];
            const fileName = file?.name;
            const hasError = !!uploadError;
            
            return (
              <div key={docId} className="flex flex-col items-center bg-gray-50 rounded-xl shadow p-6 border border-gray-200" style={{ fontFamily: 'inherit', boxShadow: '0 2px 8px 0 #e0e7ef' }}>
                <div className="mb-4 flex items-center justify-center" style={{ width: 64, height: 64 }}>
                  <div style={{ 
                    width: 64, 
                    height: 64, 
                    background: isUploaded ? '#22c55e' : hasError ? '#ef4444' : '#25ABB9', 
                    borderRadius: '50%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    {isUploading ? (
                      // Icono de carga
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
                        <path d="M21 12a9 9 0 11-6.219-8.56" />
                      </svg>
                    ) : isUploaded ? (
                      // Icono de éxito
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <polyline points="9 14 12 17 22 7" stroke="#fff" fill="none" />
                      </svg>
                    ) : hasError ? (
                      // Icono de error
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="12" y1="9" x2="12" y2="13" stroke="#fff" />
                        <line x1="12" y1="17" x2="12.01" y2="17" stroke="#fff" />
                      </svg>
                    ) : (
                      // Icono normal
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    )}
                  </div>
                </div>
                <div className="font-semibold text-center mb-2 text-lg" style={{ color: '#111827', fontFamily: 'inherit' }}>
                  {doc.name_required_documents}
                  {doc.amount && Number(doc.amount) > 1 ? ` (${doc._instance} de ${doc.amount})` : null}
                </div>
                <div className="text-xs mb-2 text-center min-h-[18px]" style={{ color: '#374151', fontFamily: 'inherit' }}>
                  {isUploading ? "Subiendo..." : 
                   hasError ? `Error: ${uploadError}` :
                   fileName ? `Archivo: ${fileName}` : 
                   "Ningún archivo seleccionado"}
                </div>
                <input
                  id={`file-input-${docId}`}
                  type="file"
                  className="hidden"
                  onChange={e => handleFileSelect(idx, e.target.files?.[0] || null)}
                  tabIndex={-1}
                  disabled={isUploading}
                />
                {!isUploaded && !file && (
                  <button
                    type="button"
                    className="w-full btn-gh py-2 px-4 rounded mb-2 !text-white !bg-[#25ABB9]"
                    style={{ fontWeight: 500, fontSize: '1rem' }}
                    onClick={() => {
                      if (isUploading) return;
                      setOpenIndex(idx);
                      setTimeout(() => {
                        const input = document.getElementById(`file-input-${docId}`) as HTMLInputElement;
                        if (input) input.click();
                      }, 0);
                    }}
                    disabled={isUploading}
                  >
                    Seleccionar archivo
                  </button>
                )}
                {!isUploaded && file && (
                  <button
                    type="button"
                    className="w-full btn-gh py-2 px-4 rounded mb-2 !text-white !bg-[#22c55e]"
                    style={{ fontWeight: 500, fontSize: '1rem' }}
                    onClick={() => handleFileUpload(idx)}
                    disabled={isUploading}
                  >
                    {isUploading ? "Subiendo..." : "Subir archivo"}
                  </button>
                )}
                {!isUploaded && hasError && (
                  <button
                    type="button"
                    className="w-full btn-gh py-2 px-4 rounded mb-2 !text-white !bg-[#ef4444]"
                    style={{ fontWeight: 500, fontSize: '1rem' }}
                    onClick={() => {
                      setUploadErrors(prev => ({ ...prev, [docId]: "" }));
                      const input = document.getElementById(`file-input-${docId}`) as HTMLInputElement;
                      if (input) input.click();
                    }}
                  >
                    Reintentar
                  </button>
                )}
                {isUploaded && (
                  <span className="text-green-600 text-xs mt-1 font-semibold" style={{ fontFamily: 'inherit' }}>
                    ✅ Subido exitosamente
                  </span>
                )}
                {isUploading && (
                  <span className="text-blue-600 text-xs mt-1 font-semibold" style={{ fontFamily: 'inherit' }}>
                    📤 Subiendo archivo...
                  </span>
                )}
                {hasError && (
                  <div className="text-red-600 text-xs mt-1 text-center">
                    ❌ Error: {uploadErrors[docId]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 