// src/services/documentUploadService.ts

const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp'
];

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.gif', '.webp'];

const MAX_FILE_SIZE = 50 * 1024 * 1024;

const validateFile = (file: File): void => {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('El archivo es demasiado grande (máximo 50MB)');
  }

  const isValidType = ALLOWED_FILE_TYPES.includes(file.type);
  const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
  const isValidExtension = ALLOWED_EXTENSIONS.includes(fileExtension);

  if (!isValidType && !isValidExtension) {
    throw new Error('Tipo de archivo no permitido. Use: PDF, DOC, DOCX, JPG, JPEG, PNG, GIF, WEBP');
  }
};

const getApiUrl = (): string => {
  const url = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://k22ynemwt1.execute-api.us-east-2.amazonaws.com/api/v1';
  // Eliminar barra diagonal al final si existe
  return url.endsWith('/') ? url.slice(0, -1) : url;
};

const mapBackendError = (status: number, responseText: string): string => {
  try {
    const errorResponse = JSON.parse(responseText);
    return errorResponse.message || errorResponse.error || `Error ${status}`;
  } catch {
    return responseText || `Error ${status}`;
  }
};

const uploadDocument = async (file: File, id_folder: number): Promise<any> => {
  try {
    console.log('=== UPLOAD DOCUMENT ===');
    console.log('File:', file.name, file.size, 'bytes');
    console.log('Folder ID:', id_folder);

    validateFile(file);
    const apiUrl = getApiUrl();

    console.log('API URL:', apiUrl);

    const formData = new FormData();
    formData.append('file', file, file.name); // 👈 importante: agrega nombre
    formData.append('id_folder', id_folder.toString());

    console.log('FormData entries:');
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    const url = `${apiUrl}/document`;
    console.log('Request URL:', url);

    const response = await fetch(url, {
      method: 'POST',
      // 👇 sin Authorization ni Accept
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
      return JSON.parse(responseText);
    } catch {
      return responseText;
    }

  } catch (error: any) {
    console.error('Upload preparation error:', error);
    throw error;
  }
};

export { uploadDocument };
