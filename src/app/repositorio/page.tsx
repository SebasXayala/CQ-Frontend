"use client"
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const CARPETAS_POR_PAGINA = 8;
import Sidebar from "@/components/sidebar";
import ProtectedLayout from "@/components/ProtectedLayout";
import { useSession } from "next-auth/react";
import { obtenerFolders } from "@/services/folderService";
import { Button } from "@/components/ui/button";

interface Carpeta {
  id: string;
  nombre: string;
  tipoDocumento: string;
  cedula: string;
  cargo: string;
  tipoPersonal: string;
  fechaCreacion: string;
  celular: string;
  email: string;
  enlace: string;
}

export default function RepositorioPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [carpetas, setCarpetas] = useState<Carpeta[]>([]);
  const [carpetasFiltradas, setCarpetasFiltradas] = useState<Carpeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroCedula, setFiltroCedula] = useState("");
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    const fetchFolders = async () => {
      const token = (session as { accessToken?: string })?.accessToken;
      if (!token) return;
      try {
        const folders = await obtenerFolders(token);
        const carpetasAdaptadas = folders.map((folder: any) => ({
          id: folder.id_folder?.toString() || folder.id_candidate?.toString() || folder.id?.toString() || "",
          nombre: folder.candidate?.name || "",
          cedula: folder.candidate?.identifier || "",
          cargo: '',
          tipoDocumento: folder.candidate?.identifier_type || "",
          tipoPersonal: '',
          fechaCreacion: folder.creation_date ? new Date(folder.creation_date).toLocaleDateString("es-ES") : "",
          celular: folder.candidate?.phone || "",
          email: folder.candidate?.email || "",
          enlace: `/repositorio/${folder.id_folder || folder.id_candidate || folder.id}`,
        }));
        // Contar cuántas carpetas hay por cédula
        const cedulaCount: Record<string, number> = {};
        carpetasAdaptadas.forEach((c: Carpeta) => {
          if (c.cedula) {
            cedulaCount[c.cedula] = (cedulaCount[c.cedula] || 0) + 1;
          }
        });

        const cedulaIndex: Record<string, number> = {};
        const carpetasConSufijo = carpetasAdaptadas.map((c: Carpeta) => {
          if (!c.cedula) return c;
          cedulaIndex[c.cedula] = (cedulaIndex[c.cedula] || 0) + 1;
          return {
            ...c,
            cedula: `${c.cedula}-${cedulaIndex[c.cedula]}`,
          };
        });
        setCarpetas(carpetasConSufijo);
        setCarpetasFiltradas(carpetasConSufijo);
      } catch (error) {
        console.error("Error obteniendo carpetas:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFolders();
  }, [session]);

  // Filtro por cédula
  useEffect(() => {
    if (!filtroCedula) {
      setCarpetasFiltradas(carpetas);
    } else {
      setCarpetasFiltradas(
        carpetas.filter((c) => c.cedula.toLowerCase().includes(filtroCedula.toLowerCase()))
      );
    }
    setPagina(1); // Reiniciar a la primera página al filtrar
  }, [filtroCedula, carpetas]);

  // Paginación
  const totalPaginas = Math.ceil(carpetasFiltradas.length / CARPETAS_POR_PAGINA);
  const inicio = (pagina - 1) * CARPETAS_POR_PAGINA;
  const fin = inicio + CARPETAS_POR_PAGINA;
  const carpetasPagina = carpetasFiltradas.slice(inicio, fin);

  return (
    <ProtectedLayout>
      <div className="flex min-h-screen w-full">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">
          <h1 className="text-2xl font-bold mb-6 text-gray-900">Repositorio de Carpetas</h1>
          <div className="bg-white p-6 rounded-lg shadow-sm border min-h-[400px]" style={{ maxHeight: 680 }}>
            <div className="mb-4 flex items-center gap-2">
              <label htmlFor="filtro-cedula" className="font-medium text-gray-700 whitespace-nowrap">Filtrar carpetas:</label>
              <input
                id="filtro-cedula"
                type="text"
                placeholder="Por cédula..."
                value={filtroCedula}
                onChange={e => setFiltroCedula(e.target.value)}
                className="filtro-cedula-input border border-[#25ABB9] bg-white rounded px-4 py-2 text-base font-semibold text-gray-800 shadow focus:outline-none focus:ring-2 focus:ring-[#25ABB9] transition-all"
                style={{ maxWidth: 260 }}
              />
            </div>
            {loading ? (
              <div className="text-gray-500">Cargando carpetas...</div>
            ) : carpetasFiltradas.length === 0 ? (
              <div className="text-gray-500">No hay carpetas disponibles.</div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {carpetasPagina.map((carpeta) => (
                    <div
                      key={carpeta.id}
                      className="flex flex-col items-center bg-gray-50 border border-gray-200 rounded-lg p-6 shadow hover:shadow-md transition-shadow cursor-pointer group"
                      onClick={() => router.push(carpeta.enlace)}
                    >
                      <div className="w-16 h-16 carpeta-icon-bg flex items-center justify-center mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#fff" className="w-8 h-8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V6.375A2.625 2.625 0 014.875 3.75h3.38c.621 0 1.21.292 1.58.792l1.06 1.416c.37.5.959.792 1.58.792h5.655a2.625 2.625 0 012.625 2.625v3.375" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75v4.875A2.625 2.625 0 004.875 20.25h14.25a2.625 2.625 0 002.625-2.625V12.75m-19.5 0h19.5" />
                        </svg>
                      </div>
                      <div className="text-lg font-semibold text-gray-800 mb-1">{carpeta.nombre}</div>
                      <div className="text-sm text-gray-600 mb-2"> {carpeta.cedula}</div>
                      <Button className="w-full btn-carpeta text-white mt-2">Ingresar</Button>
                    </div>
                  ))}
                </div>
                {/* Paginación */}
                {totalPaginas > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-6">
                    <button
                      className="px-3 py-1 rounded bg-gray-200 text-gray-700 font-semibold disabled:opacity-50"
                      onClick={() => setPagina((p) => Math.max(1, p - 1))}
                      disabled={pagina === 1}
                    >
                      Anterior
                    </button>
                    <span className="font-semibold text-[#25ABB9]">Página {pagina} de {totalPaginas}</span>
                    <button
                      className="px-3 py-1 rounded bg-gray-200 text-gray-700 font-semibold disabled:opacity-50"
                      onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                      disabled={pagina === totalPaginas}
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </ProtectedLayout>
  );
}
