"use server";

interface CandidateData {
  name: string;
  identifier: string;
  identifier_type: string;
  email: string;
  phone: string;
  profile: string | number;
  position: string | number;
}

interface FolderData {
  candidateData: CandidateData;
}

export interface DownloadResponse {
  downloadUrl: string;
  filename: string;
}

const crearFolder = async (data: FolderData, token: string) => {
  console.log(`[crearFolder] Iniciando creación de carpeta:`, data);
  
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/folder`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  
  if (!res.ok) {
    let errorMsg = "Error creando folder";
    try {
      const errorBody = await res.json();
      console.error("[crearFolder] Error del backend al crear folder:", errorBody);
      
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
      
      // Mensajes más específicos para errores comunes
      if (errorMsg.includes("está asociado a una o más carpetas")) {
        errorMsg = "No se puede crear la carpeta: El candidato ya existe y tiene carpetas asociadas.";
      } else if (errorMsg.includes("duplicate") || errorMsg.includes("duplicado")) {
        errorMsg = "No se puede crear la carpeta: Ya existe un candidato con esta identificación.";
      }
      
    } catch (parseError) {
      console.error("[crearFolder] Error parsing response:", parseError);
      errorMsg = `Error del servidor (${res.status}): ${res.statusText}`;
    }
    
    console.error(`[crearFolder] Lanzando error: ${errorMsg}`);
    throw new Error(`CREAR_FOLDER: ${errorMsg}`);
  }
  
  console.log(`[crearFolder] Carpeta creada exitosamente`);
  return res.json();
};

const obtenerFolders = async (token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/folder`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error obteniendo folders";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch { }
    throw new Error(errorMsg);
  }
  return res.json();
};

const modificarFolder = async (id: number, data: Partial<FolderData>, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/folder/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }
  );
  if (!res.ok) {
    let errorMsg = "Error modificando folder";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch { }
    throw new Error(errorMsg);
  }
  return res.json();
};

const eliminarFolder = async (id: number, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/folder/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  if (!res.ok) {
    let errorMsg = "Error eliminando folder";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch { }
    throw new Error(errorMsg);
  }
  return res.json();
};

const obtenerDocumentosPorFolder = async (folderId: string, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/document/folder/${folderId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error obteniendo documentos de la carpeta";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch { }
    throw new Error(errorMsg);
  }
  const data = await res.json();
  console.log("Respuesta del servicio:", data);
  return data;
};

const downloadDocument = async (
  documentId: string,
  token: string
): Promise<DownloadResponse> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/document/${documentId}/download`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!res.ok) {
    let errorMsg = "Error al obtener el enlace de descarga";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        errorMsg = Array.isArray(errorBody.message)
          ? errorBody.message.join(". ")
          : errorBody.message;
      }
    } catch {
      // en caso de que no devuelva JSON válido
    }
    throw new Error(errorMsg);
  }

  // 👇 aquí ya garantizamos el tipado
  const data: DownloadResponse = await res.json();
  return data;
};
const downloadDocumentSecure = async (documentId: string, token: string): Promise<Blob> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/document/${documentId}/download`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    let errorMsg = "Error al descargar el archivo";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch { }
    throw new Error(errorMsg);
  }

  return res.blob();
};

const obtenerFolderPorId = async (id: string, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/folder/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error obteniendo el folder";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch { }
    throw new Error(errorMsg);
  }
  return res.json();
};

export { crearFolder, obtenerFolders, modificarFolder, eliminarFolder, obtenerDocumentosPorFolder, downloadDocument, downloadDocumentSecure, obtenerFolderPorId };
