"use server";

// Servicio para actualizar/reemplazar documentos existentes
// Elimina el archivo anterior y sube el nuevo manteniendo el mismo registro

interface UpdateDocumentResponse {
  id_document: number;
  document_name: string;
  document_url: string;
  message: string;
}

const validateFile = (file: File): void => {
  const maxSize = 10 * 1024 * 1024; // 10MB (debe coincidir con next.config.ts)
  if (file.size > maxSize) {
    throw new Error(`El archivo es demasiado grande (${(file.size / 1024 / 1024).toFixed(1)}MB). Tamaño máximo permitido: 10MB`);
  }

  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp'
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Tipo de archivo no permitido. Use: PDF, DOC, DOCX, JPG, JPEG, PNG, GIF, WEBP');
  }
};

const getApiUrl = (): string => {
  return process.env.NEXT_PUBLIC_BACKEND_URL || 'https://k22ynemwt1.execute-api.us-east-2.amazonaws.com/api/v1/';
};

const mapBackendError = (status: number, responseText: string): string => {
  // Error específico de tamaño de archivo
  if (status === 413) {
    return 'El archivo es demasiado grande. Por favor, reduce el tamaño del archivo e intenta nuevamente.';
  }
  
  try {
    const errorResponse = JSON.parse(responseText);
    return errorResponse.message || errorResponse.error || `Error ${status}`;
  } catch {
    return responseText || `Error ${status}`;
  }
};

/**
 * Actualiza/reemplaza un documento existente con retry automático
 */
const updateDocument = async (
  file: File, 
  id_document: number, 
  token?: string,
  retries: number = 2
): Promise<UpdateDocumentResponse> => {
  let lastError: any;
  
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      console.log(`=== UPDATE DOCUMENT (Intento ${attempt}) ===`);
      console.log('File:', file.name, file.size, 'bytes');
      console.log('Document ID:', id_document);

      validateFile(file);
      const apiUrl = getApiUrl();

      const formData = new FormData();
      formData.append('file', file);

      const url = `${apiUrl}/document/${id_document}/update`;
      console.log('Request URL:', url);

      const headers: any = {};

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      console.log('Sending FormData with file:', file.name);

      // Agregar timeout más largo para archivos grandes
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 segundos

      const response = await fetch(url, {
        method: 'PUT',
        headers,
        body: formData,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log('Response status:', response.status);

      const responseText = await response.text();
      console.log('Response text:', responseText);

      if (!response.ok) {
        const errorMessage = mapBackendError(response.status, responseText);
        throw new Error(errorMessage);
      }

      try {
        const result = JSON.parse(responseText);
        console.log('Document updated successfully:', result);
        return result;
      } catch {
        throw new Error('Respuesta del servidor no válida');
      }

    } catch (error: any) {
      lastError = error;
      console.error(`Update document error (intento ${attempt}):`, error);
      
      // Si es el último intento, lanzar el error
      if (attempt === retries + 1) {
        break;
      }
      
      // Esperar antes del siguiente intento
      console.log(`Esperando 2 segundos antes del siguiente intento...`);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  throw lastError;
};

/**
 * Elimina un documento específico (solo eliminar, sin reemplazar)
 * 
 * @param id_document - ID del documento a eliminar
 * @param token - Token de autenticación
 */
const deleteDocument = async (id_document: number, token: string): Promise<void> => {
  try {
    const apiUrl = getApiUrl();
    const url = `${apiUrl}/document/${id_document}`;
    
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const responseText = await response.text();
      const errorMessage = mapBackendError(response.status, responseText);
      throw new Error(errorMessage);
    }

    console.log('Document deleted successfully');
  } catch (error: any) {
    console.error('Delete document error:', error);
    throw error;
  }
};

export { updateDocument, deleteDocument };
export type { UpdateDocumentResponse };
