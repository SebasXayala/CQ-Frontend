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
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    throw new Error('El archivo es demasiado grande. Tamaño máximo: 10MB');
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
  try {
    const errorResponse = JSON.parse(responseText);
    return errorResponse.message || errorResponse.error || `Error ${status}`;
  } catch {
    return responseText || `Error ${status}`;
  }
};

/**
 * Actualiza/reemplaza un documento existente
 * Elimina el archivo anterior y sube el nuevo manteniendo el mismo registro
 * 
 * @param file - Nuevo archivo a subir
 * @param id_document - ID del documento a reemplazar
 * @param token - Token de autenticación (opcional para candidatos)
 * @returns Información del documento actualizado
 */
const updateDocument = async (
  file: File, 
  id_document: number, 
  token?: string
): Promise<UpdateDocumentResponse> => {
  try {
    console.log('=== UPDATE DOCUMENT ===');
    console.log('File:', file.name, file.size, 'bytes');
    console.log('Document ID:', id_document);

    validateFile(file);
    const apiUrl = getApiUrl();

    const formData = new FormData();
    formData.append('file', file, file.name);

    const url = `${apiUrl}/document/${id_document}/update`;
    console.log('Request URL:', url);

    const headers: any = {
      // No agregar Content-Type para FormData, el navegador lo maneja automáticamente
    };

    // Agregar token solo si está disponible (para administradores)
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: 'PUT', // O PATCH según lo que defina el backend
      headers,
      body: formData
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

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
    console.error('Update document error:', error);
    throw error;
  }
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
