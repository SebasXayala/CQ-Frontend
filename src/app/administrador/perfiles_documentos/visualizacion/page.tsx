"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";
import { obtenerPerfiles } from "@/services/profileService";
import { obtenerRequiredDocuments } from "@/services/requiredDocumentsService";
import { useSession } from "next-auth/react";

interface Perfil {
  id_profile: number;
  name: string;
}

interface DocumentoRequerido {
  id_required_document: number;
  name: string;
  amount?: number;
  description?: string;
}

export default function VisualizacionPerfilesDocumentosPage() {
  // Navegación entre páginas
  const handleNavigate = (path: string) => {
    window.location.href = path;
  };
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [documentos, setDocumentos] = useState<DocumentoRequerido[]>([]);
  const [viewProfile, setViewProfile] = useState<number | null>(null);
  const [viewDocuments, setViewDocuments] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState<AdminMenuOption>("perfiles_documentos");
  const { data: session } = useSession();
  const token = (session as { accessToken?: string })?.accessToken;

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const perfilesData = await obtenerPerfiles(token);
        setPerfiles(Array.isArray(perfilesData) ? perfilesData : perfilesData.data || []);
        const documentosData = await obtenerRequiredDocuments(token);
        setDocumentos(Array.isArray(documentosData) ? documentosData : documentosData.data || []);
      } catch {
        setPerfiles([]);
        setDocumentos([]);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchData();
  }, [token]);

  useEffect(() => {
    const fetchProfileDocs = async () => {
      if (!token || !viewProfile) return;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/list_document/profileUser/${viewProfile}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error("Error obteniendo documentos asociados");
        const docs = await res.json();
        const docIds = Array.isArray(docs)
          ? docs.map((d: any) => d.id_required_document || d.id_required_documents)
          : [];
        setViewDocuments(docIds);
      } catch {
        setViewDocuments([]);
      }
    };
    if (viewProfile) fetchProfileDocs();
  }, [viewProfile, token]);

  const handleViewProfileChange = (id: number) => {
    setViewProfile(id);
  };

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Administración</h1>
        <div className="flex gap-8">
          <AdminSideMenu active={activeMenu} onChange={setActiveMenu} />
          <div className="flex-1">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              {/* Botones de navegación tipo tabs */}
              <div className="mb-8 flex gap-4 border-b">
                <button
                  className={`px-4 py-2 font-semibold border-b-2 transition-colors ${true ? 'border-[#25ABB9] text-[#25ABB9] bg-[#e6f7fa]' : 'border-transparent text-gray-600'}`}
                  onClick={() => handleNavigate('/administrador/perfiles_documentos/visualizacion')}
                >
                  Visualizar
                </button>
                <button
                  className={`px-4 py-2 font-semibold border-b-2 transition-colors ${false ? 'border-[#25ABB9] text-[#25ABB9] bg-[#e6f7fa]' : 'border-transparent text-gray-600'}`}
                  onClick={() => handleNavigate('/administrador/perfiles_documentos/asociacion')}
                >
                  Asociar/Desasociar
                </button>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Visualizar Documentos Asociados a Perfiles</h2>
              {loading ? (
                <p>Cargando...</p>
              ) : (
                <div>
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="w-full md:w-1/3 max-w-[660px]">
                      <label className="block mb-1 text-sm font-medium">Selecciona un perfil:</label>
                      <select
                        className="w-full border rounded px-3 py-2"
                        value={viewProfile ?? ''}
                        onChange={e => handleViewProfileChange(Number(e.target.value))}
                      >
                        <option value="" disabled>Selecciona...</option>
                        {perfiles.map(perfil => (
                          <option key={perfil.id_profile} value={perfil.id_profile}>{perfil.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-full md:w-2/3 min-w-[320px]">
                      <div className="bg-[#e6f7fa] rounded-lg p-4 border min-h-[120px] h-full mt-2 md:mt-0">
                        {!viewProfile ? (
                          <p className="text-gray-400 text-sm">Selecciona un perfil</p>
                        ) : viewDocuments.length === 0 ? (
                          <p className="text-gray-400 text-sm">Sin documentos asociados</p>
                        ) : (
                          <ul className="space-y-1">
                            {documentos.filter(d => viewDocuments.includes(d.id_required_document)).map(d => (
                              <li key={d.id_required_document} className="text-[#25ABB9] text-sm font-medium flex items-center gap-1">
                                <span>•</span> {d.name}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
