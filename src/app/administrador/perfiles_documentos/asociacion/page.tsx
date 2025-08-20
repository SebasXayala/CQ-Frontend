"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/sidebar";
import AdminSideMenu, { AdminMenuOption } from "@/components/AdminSideMenu";
import { obtenerPerfiles } from "@/services/profileService";
import { obtenerRequiredDocuments } from "@/services/requiredDocumentsService";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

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

export default function AsociacionPerfilesDocumentosPage() {
  // Navegación entre páginas
  const handleNavigate = (path: string) => {
    window.location.href = path;
  };
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [documentos, setDocumentos] = useState<DocumentoRequerido[]>([]);
  const [editProfile, setEditProfile] = useState<number | null>(null);
  const [editDocuments, setEditDocuments] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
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
      if (!token || !editProfile) return;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/list_document/profileUser/${editProfile}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error("Error obteniendo documentos asociados");
        const docs = await res.json();
        const docIds = Array.isArray(docs)
          ? docs.map((d: any) => d.id_required_document ?? d.id_required_documents ?? d.id)
          : [];
        setEditDocuments(docIds);
      } catch {
        setEditDocuments([]);
      }
    };
    if (editProfile) fetchProfileDocs();
  }, [editProfile, token]);

  const handleEditProfileChange = (id: number) => {
    setEditProfile(id);
    setSuccessMsg(null);
    setErrorMsg(null);
  };
  const handleEditDocumentToggle = (id: number) => {
    setEditDocuments(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    );
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const handleSave = async () => {
    if (!editProfile) {
      setErrorMsg("Selecciona un perfil.");
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/list_document/profile/${editProfile}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          document_ids: editDocuments,
        }),
      });
      if (!res.ok) {
        let msg = "Error guardando asociación";
        try {
          const errorBody = await res.json();
          if (errorBody?.message) {
            msg = Array.isArray(errorBody.message) ? errorBody.message.join(". ") : errorBody.message;
          }
        } catch { }
        throw new Error(msg);
      }
      setSuccessMsg("¡Asociación guardada correctamente!");
    } catch (err: any) {
      setErrorMsg(err?.message || "Error guardando asociación");
    } finally {
      setSaving(false);
    }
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
                  className={`px-4 py-2 font-semibold border-b-2 transition-colors ${false ? 'border-[#25ABB9] text-[#25ABB9] bg-[#e6f7fa]' : 'border-transparent text-gray-600'}`}
                  onClick={() => handleNavigate('/administrador/perfiles_documentos/visualizacion')}
                >
                  Visualizar
                </button>
                <button
                  className={`px-4 py-2 font-semibold border-b-2 transition-colors ${true ? 'border-[#25ABB9] text-[#25ABB9] bg-[#e6f7fa]' : 'border-transparent text-gray-600'}`}
                  onClick={() => handleNavigate('/administrador/perfiles_documentos/asociacion')}
                >
                  Asociar/Desasociar
                </button>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Asociar Documentos a Perfiles</h2>
              {loading ? (
                <p>Cargando...</p>
              ) : (
                <div>
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="w-full md:w-1/3 max-w-[660px]">
                      <label className="block mb-1 text-sm font-medium">Selecciona un perfil:</label>
                      <select
                        className="w-full border rounded px-3 py-2"
                        value={editProfile ?? ''}
                        onChange={e => handleEditProfileChange(Number(e.target.value))}
                      >
                        <option value="" disabled>Selecciona...</option>
                        {perfiles.map(perfil => (
                          <option key={perfil.id_profile} value={perfil.id_profile}>{perfil.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-full md:w-2/3 min-w-[320px]">
                      <div className="bg-[#f5f8fa] rounded-lg p-4 border max-h-[420px] h-full mt-2 md:mt-0">
                        {documentos.length === 0 ? (
                          <p>No hay documentos.</p>
                        ) : (
                          <ul className="space-y-2 overflow-y-auto max-h-[340px] pr-2">
                            {documentos.map(doc => (
                              <li key={doc.id_required_document} className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={editDocuments.includes(doc.id_required_document)}
                                  onChange={() => handleEditDocumentToggle(doc.id_required_document)}
                                  className="accent-[#25ABB9]"
                                  disabled={!editProfile}
                                />
                                <span className="text-gray-800">{doc.name}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end mt-6">
                    <Button
                      className="bg-[#25ABB9] text-white px-6 py-2 rounded hover:bg-[#1e8e9b] font-semibold"
                      onClick={handleSave}
                      disabled={saving || !editProfile}
                    >
                      {saving ? "Guardando..." : "Guardar Asociación"}
                    </Button>
                  </div>
                  {errorMsg && (
                    <div className="mt-4 p-2 bg-red-100 text-red-700 rounded border border-red-200">{errorMsg}</div>
                  )}
                  {successMsg && (
                    <div className="mt-4 p-2 bg-green-100 text-green-700 rounded border border-green-200">{successMsg}</div>
                  )}
                  {editProfile && (
                    <div className="mt-8">
                      <h4 className="font-semibold mb-2">Selección actual:</h4>
                      <div className="bg-gray-50 rounded p-4 border">
                        <div><b>Perfil:</b> {perfiles.find(p => p.id_profile === editProfile)?.name}</div>
                        <div className="mt-2">
                          <b>Documentos asociados:</b>
                          <ul className="list-disc ml-6">
                            {documentos.filter(d => editDocuments.includes(d.id_required_document)).map(d => (
                              <li key={d.id_required_document}>{d.name}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
