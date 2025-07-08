"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SubidaPage() {
  const [numeroDocumento, setNumeroDocumento] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!numeroDocumento) {
      setError("El número de documento es requerido");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push("/subida/upload");
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm space-y-6"
        onSubmit={handleSubmit}
      >
        <div>
          <label className="block text-sm mb-1 text-gray-700" htmlFor="numeroDocumento">
            Numero de Documento
          </label>
          <input
            id="numeroDocumento"
            type="text"
            className="text-gray-900 w-full px-4 py-2 rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400"
            value={numeroDocumento}
            onChange={e => setNumeroDocumento(e.target.value)}
          />
          {error && (
            <p className="text-red-500 text-xs mt-1">{error}</p>
          )}
        </div>
        <button
          type="submit"
          className="w-full py-2 bg-gray-800 text-white rounded-md mt-2 shadow-md hover:bg-gray-900 transition"
          disabled={isLoading}
        >
          {isLoading ? "Cargando..." : "Enviar"}
        </button>
      </form>
    </div>
  );
} 