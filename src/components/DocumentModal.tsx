import React, { useEffect } from 'react';
import { Button } from './ui/button';
import { useSession } from "next-auth/react";
import { downloadDocument, downloadDocumentSecure } from '@/services/folderService';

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
    const token = (session as { accessToken?: string })?.accessToken;
    
    if (!token) {
      console.error('No hay token de autenticación disponible');
      alert('Debe iniciar sesión para descargar documentos');
      return;
    }

    try {
      if (documentId) {
        const blob = await downloadDocumentSecure(documentId.toString(), token);
        
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = documentName;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        window.URL.revokeObjectURL(url);
      } else {
        console.warn('Usando método de descarga menos seguro como fallback');
        const link = document.createElement('a');
        link.href = documentUrl;
        link.download = documentName;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Error al descargar el documento:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido al descargar';
      alert(`Error al descargar el documento: ${errorMessage}`);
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
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const errorDiv = target.nextElementSibling as HTMLElement;
                  if (errorDiv) errorDiv.classList.remove('hidden');
                }}
              />
              <div className="hidden text-center text-gray-500 bg-white p-8 rounded-lg shadow">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mx-auto mb-4 text-red-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                <p className="text-lg font-medium mb-2">No se pudo cargar la imagen</p>
                <p className="text-gray-600 mb-4">El archivo puede estar dañado o no ser una imagen válida.</p>
                <Button onClick={handleDownload}>
                  Descargar archivo
                </Button>
              </div>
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
                <div className="mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mx-auto text-blue-500">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 18H3.75c-.621 0-1.125-.504-1.125-1.125V13.5c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v6.75a1.125 1.125 0 01-1.125 1.125z" />
                  </svg>
                </div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  Documento de Office
                </h4>
                <p className="text-gray-600 mb-4">
                  Los documentos de Microsoft Office deben abrirse en una aplicación externa.
                </p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={openInNewTab} className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                    Abrir en línea
                  </Button>
                  <Button onClick={handleDownload} variant="outline">
                    Descargar
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center h-full flex flex-col justify-center">
              <div className="bg-white p-8 rounded-lg shadow max-w-md mx-auto">
                <div className="mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mx-auto text-gray-400">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  Vista previa no disponible
                </h4>
                <p className="text-gray-600 mb-4">
                  Este tipo de archivo no se puede mostrar en el navegador.
                </p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={openInNewTab}>
                    Abrir en nueva pestaña
                  </Button>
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
