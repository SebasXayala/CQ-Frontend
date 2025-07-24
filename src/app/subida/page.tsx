"use client"


import React, { useState, useEffect } from "react";
import { getDocumentsByProfile } from "@/services/profileDocumentsService";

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
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDocuments = async () => {
      setIsLoading(true);
      try {
        const profileStr = localStorage.getItem("candidate_profile");
        const token = localStorage.getItem("candidate_token");
        let id_profile = 1; // fallback
        if (profileStr) {
          try {
            const profile = JSON.parse(profileStr);
            id_profile = profile.id_profile || profile.id;
          } catch {}
        }
        if (!token) throw new Error("No hay token de sesión");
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

  const handleFileChange = (idx: number, file: File | null) => {
    setFiles(prev => ({ ...prev, [documents[idx]._uniqueId]: file }));
    setOpenIndex(null);
  };

  if (isLoading) return <div className="p-8">Cargando...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: 'url(/assets/fondo_1_2.jpg) no-repeat center center fixed', backgroundSize: 'cover' }}>
      <div className="bg-white bg-opacity-90 p-12 rounded-lg shadow-md w-full max-w-7xl">
        <h2 className="text-3xl font-bold mb-8 text-center" style={{ color: '#25ABB9', fontFamily: 'inherit' }}>Subida de Documentos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {documents.map((doc, idx) => {
            const uploaded = !!files[doc._uniqueId];
            const fileName = files[doc._uniqueId]?.name;
            return (
              <div key={doc._uniqueId} className="flex flex-col items-center bg-gray-50 rounded-xl shadow p-6 border border-gray-200" style={{ fontFamily: 'inherit', boxShadow: '0 2px 8px 0 #e0e7ef' }}>
                <div className="mb-4 flex items-center justify-center" style={{ width: 64, height: 64 }}>
                  <div style={{ width: 64, height: 64, background: '#25ABB9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {uploaded ? (
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <polyline points="9 14 12 17 22 7" stroke="#fff" fill="none" />
                      </svg>
                    ) : (
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
                  {fileName ? `Archivo: ${fileName}` : "Ningún archivo seleccionado"}
                </div>
                <input 
                  id={`file-input-${doc._uniqueId}`} 
                  type="file"
                  className="hidden"
                  onChange={e => handleFileChange(idx, e.target.files?.[0] || null)}
                  tabIndex={-1}
                />
                <button
                  type="button"
                  className="w-full btn-gh py-2 px-4 rounded mb-2 !text-white !bg-[#25ABB9]"
                  style={{ fontWeight: 500, fontSize: '1rem' }}
                  onClick={() => {
                    setOpenIndex(idx);
                    setTimeout(() => {
                      const input = document.getElementById(`file-input-${doc._uniqueId}`) as HTMLInputElement;
                      if (input) input.click();
                    }, 0);
                  }}
                >
                  {uploaded ? "Cambiar archivo" : "Seleccionar archivo"}
                </button>
                {uploaded && (
                  <span className="text-green-600 text-xs mt-1 font-semibold" style={{ fontFamily: 'inherit' }}>Subido</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 