"use client"

import React, { useState, useEffect } from "react";

const API_BASE = "https://cq-backend-production.up.railway.app";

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
    // Obtener el id_profile y el token del localStorage
    const profileStr = localStorage.getItem("candidate_profile");
    const token = localStorage.getItem("candidate_token");
    let id_profile = 1; // fallback
    if (profileStr) {
      try {
        const profile = JSON.parse(profileStr);
        id_profile = profile.id_profile;
      } catch {}
    }
    let headers = new Headers();
    if (token) {
      headers.append("Authorization", `Bearer ${token}`);
    }
    fetch(`${API_BASE}/api/v1/list_document/profile/${id_profile}`, {
      headers,
    })
      .then(res => {
        if (!res.ok) throw new Error("Error al obtener documentos");
        return res.json();
      })
      .then(data => {
        setDocuments(data);
        setIsLoading(false);
      })
      .catch(() => {
        setError("No se pudieron cargar los documentos requeridos");
        setIsLoading(false);
      });
  }, []);

  const handleFileChange = (idx: number, file: File | null) => {
    setFiles(prev => ({ ...prev, [documents[idx].id_required_documents]: file }));
    setOpenIndex(null);
  };

  if (isLoading) return <div className="p-8">Cargando...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cover bg-no-repeat" style={{ backgroundImage: 'url(/assets/fondo_1_2.jpg)' }}>
      <div className="bg-white bg-opacity-90 p-12 rounded-lg shadow-md w-full max-w-5xl">
        <h2 className="text-3xl font-bold mb-8 text-gray-900 text-center">Subida de Documentos:</h2>
        <div className="grid grid-cols-4 md:grid-cols-5 gap-10">
          {documents.map((doc, idx) => {
            const uploaded = !!files[doc.id_required_documents];
            const fileName = files[doc.id_required_documents]?.name;
            return (
              <div key={doc.id_required_documents} className="flex flex-col items-center">
                <button
                  type="button"
                  className={`focus:outline-none ${uploaded ? "text-green-500" : "text-gray-700"} mb-2 mt-2`}
                  onClick={() => setOpenIndex(idx)}
                >
                  {uploaded
                    ? React.cloneElement(fileCheckSvg, { width: 48, height: 48, style: { marginBottom: 8 } })
                    : React.cloneElement(fileSvg, { width: 48, height: 48, style: { marginBottom: 8 } })}
                </button>
                <span className="text-base text-gray-900 font-bold text-center mb-2 w-36 break-words leading-tight">
                  {doc.name_required_documents}
                </span>
                {openIndex === idx && (
                  <div className="flex flex-col items-center w-full">
                    <label className="cursor-pointer bg-teal-600 hover:bg-teal-700 text-white px-3 py-1 rounded shadow text-xs transition mb-1">
                      Seleccionar archivo
                      <input
                        type="file"
                        className="hidden"
                        onChange={e => handleFileChange(idx, e.target.files?.[0] || null)}
                        autoFocus
                      />
                    </label>
                    <span className="text-xs text-teal-700 font-semibold mt-1 min-h-[18px]">
                      {fileName ? `Archivo: ${fileName}` : "Ningún archivo seleccionado"}
                    </span>
                  </div>
                )}
                {uploaded && (
                  <span className="text-green-600 text-xs mt-1">Subido</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 