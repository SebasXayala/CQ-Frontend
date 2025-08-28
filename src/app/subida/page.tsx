"use client"


import React, { useState, useEffect } from "react";
import { getDocumentsByProfile } from "@/services/profileDocumentsService";
import { uploadDocument } from "@/services/documentUploadService";
import { setStatusToReview } from "@/services/candidateService";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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
  const [isFinalizingProcess, setIsFinalizingProcess] = useState(false);
  const [sessionValid, setSessionValid] = useState<boolean | null>(null);
  const [notification, setNotification] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'info';
    title: string;
    message: string;
  }>({
    show: false,
    type: 'info',
    title: '',
    message: ''
  });
  const [noDocument, setNoDocument] = useState<Record<string, boolean>>({});

  // Función para mostrar notificaciones
  const showNotification = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    setNotification({
      show: true,
      type,
      title,
      message
    });
  };

  // Función para cerrar sesión
  const handleLogout = () => {
    // Limpiar localStorage
    localStorage.removeItem("candidate_data");
    localStorage.removeItem("candidate_token");

    // Redirigir inmediatamente al login
    window.location.replace("/candidate");
  };

  // Función para cerrar notificación
  const closeNotification = () => {
    setNotification(prev => ({ ...prev, show: false }));
  };


  // Validador de sesión - Se ejecuta primero
  useEffect(() => {
    const validateSession = () => {
      const candidateStr = localStorage.getItem("candidate_data");
      const token = localStorage.getItem("candidate_token");

      if (!candidateStr || !token) {
        // Sin credenciales válidas, redirigir inmediatamente sin mostrar nada
        window.location.replace("/candidate");
        return;
      }

      try {
        // Verificar que los datos sean válidos
        const candidate = JSON.parse(candidateStr);
        if (!candidate || !candidate.profile?.id_profile) {
          window.location.replace("/candidate");
          return;
        }

        // Sesión válida, permitir continuar
        setSessionValid(true);
      } catch {
        // Error parseando datos, redirigir
        window.location.replace("/candidate");
      }
    };

    validateSession();
  }, []);

  useEffect(() => {
    // Solo cargar documentos si la sesión ya fue validada
    if (sessionValid !== true) return;

    const loadDocuments = async () => {
      setIsLoading(true);
      try {
        // En este punto ya sabemos que las credenciales existen y son válidas
        const candidateStr = localStorage.getItem("candidate_data");
        const token = localStorage.getItem("candidate_token");

        const candidate = JSON.parse(candidateStr!);
        setCandidateData(candidate);

        const id_profile = candidate.profile.id_profile;
        const data = await getDocumentsByProfile(String(id_profile), token!);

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
        // Si hay error en la carga (token inválido, etc.), redirigir al login
        window.location.replace("/candidate");
        return;
      } finally {
        setIsLoading(false);
      }
    };

    loadDocuments();
  }, [sessionValid]);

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

  // Función para verificar si todos los documentos están subidos
  const areAllDocumentsUploaded = () => {
    if (documents.length === 0) return false;

    return documents.every(doc => {
      const docId = doc._uniqueId;
      return uploadedFiles[docId] === true || noDocument[docId] === true;
    });
  };

  // Función para manejar la finalización del proceso
  const handleFinalize = async () => {
    if (isFinalizingProcess) return; // Evitar múltiples clics

    setIsFinalizingProcess(true);

    try {
      // Obtener el token y los datos del candidato
      const token = localStorage.getItem("candidate_token");

      if (!token || !candidateData?.id_candidate) {
        showNotification('error', 'Error de Sesión', 'No se encontró la información de sesión o el ID del candidato');
        return;
      }

      // Llamar al endpoint para cambiar el estado a "review"
      await setStatusToReview(candidateData.id_candidate.toString(), token);

      // Mostrar mensaje de éxito
      showNotification('success', '¡Proceso Completado!', 'El estado de tu candidatura ha sido cambiado a "En Revisión". Te contactaremos pronto.');

      // Esperar un poco antes de redirigir para que el usuario vea el mensaje
      setTimeout(() => {
        // Limpiar el localStorage y redirigir
        localStorage.removeItem("candidate_data");
        localStorage.removeItem("candidate_token");

        // Redirigir a una página de confirmación o login
        window.location.href = "/candidate";
      }, 3000);

    } catch (error: any) {
      console.error("Error finalizando proceso:", error);
      showNotification('error', 'Error al Finalizar', error.message || "Error desconocido al procesar la solicitud");
    } finally {
      setIsFinalizingProcess(false);
    }
  };

  // No renderizar nada mientras valida la sesión
  if (sessionValid === null) {
    return null;
  }

  if (isLoading) return <div className="p-8">Cargando...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  // Función para renderizar contenido según el estado del candidato
  const renderContentByStatus = () => {
    const candidateStatusId = candidateData?.candidate_status?.id_candidate_status;

    switch (candidateStatusId) {
      case 6: // Revisión
        return (
          <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: 'url(/assets/fondo_1_2.jpg) no-repeat center center fixed', backgroundSize: 'cover' }}>
            <div className="bg-white bg-opacity-90 p-12 rounded-lg shadow-md w-full max-w-4xl">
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
                  </div>
                </div>
              )}

              {/* Mensaje de revisión */}
              <div className="text-center">
                <div className="mb-6">
                  <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold mb-4" style={{ color: '#25ABB9' }}>
                    Documentos en Revisión
                  </h2>
                  <p className="text-lg text-gray-600 mb-4">
                    Tus documentos han sido recibidos y están siendo revisados por nuestro equipo.
                  </p>
                  <p className="text-gray-500">
                    Este proceso puede tomar entre 5 a 7 días hábiles. Te contactaremos pronto con los resultados.
                  </p>
                </div>
              </div>
            </div>

            {/* Botón Cerrar Sesión */}
            <button
              onClick={handleLogout}
              className="fixed bottom-6 left-6 bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-colors z-10"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Cerrar sesión
            </button>
          </div>
        );

      case 2: // Rechazado
        return (
          <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: 'url(/assets/fondo_1_2.jpg) no-repeat center center fixed', backgroundSize: 'cover' }}>
            <div className="bg-white bg-opacity-90 p-12 rounded-lg shadow-md w-full max-w-4xl">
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
                  </div>
                </div>
              )}

              {/* Mensaje de rechazo */}
              <div className="text-center">
                <div className="mb-6">
                  <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold mb-4 text-red-600">
                    Candidatura Rechazada
                  </h2>
                  <p className="text-lg text-gray-600 mb-4">
                    Lamentamos informarte que tu candidatura no ha sido aprobada en esta ocasión.
                  </p>
                  <p className="text-gray-500">
                    Te agradecemos tu interés y te invitamos a postularte en futuras oportunidades.
                  </p>
                </div>
              </div>
            </div>

            {/* Botón Cerrar Sesión */}
            <button
              onClick={handleLogout}
              className="fixed bottom-6 left-6 bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-colors z-10"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Cerrar sesión
            </button>
          </div>
        );

      case 5: // Refrendado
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
                  </div>
                </div>
              )}

              <h2 className="text-3xl font-bold mb-4 text-center" style={{ color: '#25ABB9' }}>
                Documentos para Reenviar
              </h2>

              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800">
                  <strong>Atención:</strong> Se requiere que reenvíes algunos documentos debido a inconvenientes encontrados durante la revisión.
                </p>
              </div>

              {/* Espacio para documentos a reenviar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Aquí irán los documentos específicos cuando estén los endpoints */}
                <div className="bg-yellow-50 border-2 border-dashed border-yellow-300 rounded-lg p-8 text-center">
                  <div className="text-yellow-600 mb-4">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                    Lista de Documentos
                  </h3>
                  <p className="text-yellow-600 text-sm">
                    Los documentos específicos se mostrarán aquí cuando estén disponibles los endpoints correspondientes.
                  </p>
                </div>

                <div className="bg-blue-50 border-2 border-dashed border-blue-300 rounded-lg p-8 text-center">
                  <div className="text-blue-600 mb-4">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-blue-800 mb-2">
                    Descripción de Observaciones
                  </h3>
                  <p className="text-blue-600 text-sm">
                    Las descripciones específicas de cada documento se mostrarán aquí cuando estén disponibles los endpoints correspondientes.
                  </p>
                </div>
              </div>
            </div>

            {/* Botón Cerrar Sesión */}
            <button
              onClick={handleLogout}
              className="fixed bottom-6 left-6 bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-colors z-10"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Cerrar sesión
            </button>
          </div>
        );

      case 1: // Subida (mantener pantalla actual)
      default:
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
                  const isNoDocument = noDocument[docId] === true;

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
                              isNoDocument ? "Marcado como no disponible" : "Ningún archivo seleccionado"}
                      </div>
                      <input
                        id={`file-input-${docId}`}
                        type="file"
                        className="hidden"
                        onChange={e => handleFileSelect(idx, e.target.files?.[0] || null)}
                        tabIndex={-1}
                        disabled={isUploading || isNoDocument}
                      />
                      {!isUploaded && !file && !isNoDocument && (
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
                      {!isUploaded && !file && !isNoDocument && (
                        <button
                          type="button"
                          className="w-full btn-gh py-2 px-4 rounded mb-2 !text-white !bg-[#ef4444]"
                          style={{ fontWeight: 500, fontSize: '1rem' }}
                          onClick={() => setNoDocument(prev => ({ ...prev, [docId]: true }))}
                        >
                          No cuento con ese documento
                        </button>
                      )}
                      {!isUploaded && isNoDocument && (
                        <button
                          type="button"
                          className="w-full btn-gh py-2 px-4 rounded mb-2 !text-white !bg-[#25ABB9]"
                          style={{ fontWeight: 500, fontSize: '1rem' }}
                          onClick={() => setNoDocument(prev => ({ ...prev, [docId]: false }))}
                        >
                          Desmarcar "No cuento con ese documento"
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

              {/* Botón Finalizar - Solo visible cuando todos los documentos están subidos */}
              {documents.length > 0 && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    className={`py-3 px-8 rounded-lg text-white font-semibold text-lg transition-all duration-300 ${areAllDocumentsUploaded() && !isFinalizingProcess
                      ? 'bg-green-600 hover:bg-green-700 cursor-pointer shadow-lg transform hover:scale-105'
                      : 'bg-gray-400 cursor-not-allowed opacity-60'
                      }`}
                    onClick={handleFinalize}
                    disabled={!areAllDocumentsUploaded() || isFinalizingProcess}
                    style={{ fontFamily: 'inherit' }}
                  >
                    {isFinalizingProcess ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 12a9 9 0 11-6.219-8.56" />
                        </svg>
                        Finalizando...
                      </span>
                    ) : areAllDocumentsUploaded() ? (
                      '✅ Finalizar Proceso'
                    ) : (
                      '📋 Completar todos los documentos'
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Botón Cerrar Sesión */}
            <button
              onClick={handleLogout}
              className="fixed bottom-6 left-6 bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-colors z-10"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Cerrar sesión
            </button>
          </div>
        );
    }
  };

  return (
    <>
      {renderContentByStatus()}

      {/* Componente de Notificación usando Dialog */}
      <Dialog open={notification.show} onOpenChange={closeNotification}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              <div className={`flex items-center gap-2 ${notification.type === 'success' ? 'text-green-800' :
                notification.type === 'error' ? 'text-red-800' : 'text-blue-800'
                }`}>
                {/* Icono según el tipo */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${notification.type === 'success' ? 'bg-green-100' :
                  notification.type === 'error' ? 'bg-red-100' : 'bg-blue-100'
                  }`}>
                  {notification.type === 'success' && (
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {notification.type === 'error' && (
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  {notification.type === 'info' && (
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>
                {notification.title}
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="mt-4">
            <p className="text-gray-600 text-sm leading-relaxed mb-6">
              {notification.message}
            </p>

            {/* Botón de acción */}
            <div className="flex justify-end">
              <button
                onClick={closeNotification}
                className={`px-4 py-2 rounded-md text-white font-medium transition-colors ${notification.type === 'success' ? 'bg-green-600 hover:bg-green-700' :
                  notification.type === 'error' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
              >
                Entendido
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}