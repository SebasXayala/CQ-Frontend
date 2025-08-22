import React, { useEffect } from 'react';
import { Button } from './ui/button';
import { useSession } from "next-auth/react";
import { downloadDocument } from '@/services/folderService';

interface DocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentUrl: string;
  documentName: string;
  documentId?: number;
}

export default function DocumentModal({
  isOpen,
  onClose,
  documentUrl,
  documentName,
  documentId
}: DocumentModalProps) {
  const { data: session } = useSession();

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('modal-open');

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };

      document.addEventListener('keydown', handleEscape);

      return () => {
        document.body.classList.remove('modal-open');
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isImage = /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(documentName);
  const isPdf = /\.pdf$/i.test(documentName);
  const isOfficeDoc = /\.(doc|docx|xls|xlsx|ppt|pptx)$/i.test(documentName);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleDownload = async () => {
    try {
      const token = (session as { accessToken?: string })?.accessToken;
      if (!token || !documentId) throw new Error("No hay token o documento");

      // 1. Obtener URL firmada y nombre de archivo desde backend
      const DownloadResponse = await downloadDocument(documentId.toString(), token);

      console.log("Respuesta del servicio:", DownloadResponse);

      // 2. Descargar el archivo como blob para forzar nombre
      const response = await fetch(DownloadResponse.downloadUrl);
      if (!response.ok) throw new Error("Error descargando el archivo");

      const blob = await response.blob();

      // 3. Crear link temporal
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = DownloadResponse.filename || documentName; // 👈 forzamos nombre
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Liberar memoria
      window.URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error(error);
      alert("Error al descargar el archivo");
    }
  };



  const openInNewTab = () => {
    window.open(documentUrl, '_blank');
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[9999] p-2 sm:p-4 document-modal"
      style={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg shadow-2xl w-[98vw] sm:w-[95vw] max-w-7xl h-[98vh] sm:h-[95vh] max-h-[98vh] sm:max-h-[95vh] flex flex-col animate-in fade-in-0 zoom-in-95 duration-200 mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b bg-gray-50 rounded-t-lg flex-shrink-0">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate pr-2 sm:pr-4 min-w-0 flex-1">
            {documentName}
          </h3>
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={openInNewTab}
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3 sm:w-4 sm:h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
              <span className="hidden sm:inline">Abrir</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3 sm:w-4 sm:h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              <span className="hidden sm:inline">Descargar</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="flex items-center gap-1 sm:gap-2 hover:bg-red-50 hover:text-red-600 text-xs sm:text-sm px-2 sm:px-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3 sm:w-4 sm:h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span className="hidden sm:inline">Cerrar</span>
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden bg-gray-50">
          {isImage ? (
            <div className="p-6 flex items-center justify-center h-full image-container">
              <img
                src={documentUrl}
                alt={documentName}
                className="max-w-full max-h-full object-contain shadow-lg rounded"
              />
            </div>
          ) : isPdf ? (
            <div className="h-full">
              <iframe
                src={`${documentUrl}#toolbar=1&navpanes=1&scrollbar=1&view=FitH`}
                className="w-full h-full border-0 pdf-iframe"
                title={documentName}
                allowFullScreen
              />
            </div>
          ) : isOfficeDoc ? (
            <div className="p-8 text-center h-full flex flex-col justify-center">
              <div className="bg-white p-8 rounded-lg shadow max-w-md mx-auto">
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  Documento de Office
                </h4>
                <p className="text-gray-600 mb-4">
                  Este tipo de documento se abre en una aplicación externa.
                </p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={openInNewTab}>Abrir en línea</Button>
                  <Button onClick={handleDownload} variant="outline">
                    Descargar
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center h-full flex flex-col justify-center">
              <div className="bg-white p-8 rounded-lg shadow max-w-md mx-auto">
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  Vista previa no disponible
                </h4>
                <p className="text-gray-600 mb-4">
                  Este archivo no se puede mostrar en el navegador.
                </p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={openInNewTab}>Abrir en nueva pestaña</Button>
                  <Button onClick={handleDownload} variant="outline">
                    Descargar archivo
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
