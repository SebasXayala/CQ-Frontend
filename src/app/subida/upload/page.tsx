"use client"

import React, { useState } from "react";

const folderSvg = (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-folder">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2z" />
  </svg>
);

const folderCheckSvg = (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-folder">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2z" />
    <polyline points="9 14 12 17 22 7" stroke="#22c55e" fill="none" />
  </svg>
);

// Simulación de consulta al backend
const fetchItems = async () => {
  return [
    "Documento de Identidad",
    "Certificado de Estudios",
    "Comprobante de Domicilio",
    "Hoja de Vida",
    "Foto tipo documento",
    "Certificado Médico",
    "Referencias Personales",
    "Referencias Laborales"
  ];
};

export default function UploadPage() {
  const [items, setItems] = useState<string[]>([]);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    fetchItems().then(data => {
      setItems(data);
      setIsLoading(false);
    });
  }, []);

  const handleFileChange = (idx: number, file: File | null) => {
    setFiles(prev => ({ ...prev, [items[idx]]: file }));
    setOpenIndex(null);
  };

  if (isLoading) return <div className="p-8">Cargando...</div>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-3xl">
        <h2 className="text-lg font-semibold mb-6">Subida de Documentos:</h2>
        <div className="grid grid-cols-5 gap-6">
          {items.map((item, idx) => {
            const uploaded = !!files[item];
            return (
              <div key={item} className="flex flex-col items-center">
                <button
                  type="button"
                  className={`focus:outline-none ${uploaded ? "text-green-500" : "text-gray-700"}`}
                  onClick={() => setOpenIndex(idx)}
                >
                  {uploaded ? folderCheckSvg : folderSvg}
                </button>
                <span className="text-xs text-center mt-2 mb-1 w-24 break-words">{item}</span>
                {openIndex === idx && (
                  <input
                    type="file"
                    className="mt-1 text-xs"
                    onChange={e => handleFileChange(idx, e.target.files?.[0] || null)}
                    autoFocus
                  />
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