"use client"

import React, { useState } from "react";

// Simulación de consulta al backend
const fetchItems = async () => {
  // Aquí deberías hacer la consulta real al backend
  // Por ahora, devolvemos una lista simulada
  return [
    "Documento de Identidad",
    "Certificado de Estudios",
    "Comprobante de Domicilio"
  ];
};

export default function UploadPage() {
  const [items, setItems] = useState<string[]>([]);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Cargar los items al montar el componente
  React.useEffect(() => {
    fetchItems().then(data => {
      setItems(data);
      setIsLoading(false);
    });
  }, []);

  const handleFileChange = (item: string, file: File | null) => {
    setFiles(prev => ({ ...prev, [item]: file }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Aquí puedes manejar la lógica de subida de archivos
    alert("Archivos enviados correctamente");
  };

  if (isLoading) return <div className="p-8">Cargando...</div>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        className="bg-white p-8 rounded-lg shadow-md w-full max-w-md space-y-6"
        onSubmit={handleSubmit}
      >
        <h2 className="text-lg font-semibold mb-4">Subir Documentos</h2>
        {items.map(item => (
          <div key={item} className="mb-4">
            <label className="block text-sm mb-1 text-gray-700">{item}</label>
            <input
              type="file"
              className="w-full"
              onChange={e => handleFileChange(item, e.target.files?.[0] || null)}
            />
          </div>
        ))}
        <button
          type="submit"
          className="w-full py-2 bg-gray-800 text-white rounded-md mt-2 shadow-md hover:bg-gray-900 transition"
        >
          Enviar Documentos
        </button>
      </form>
    </div>
  );
} 