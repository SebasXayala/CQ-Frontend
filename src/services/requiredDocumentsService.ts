
"use server";

interface RequiredDocumentData {
  name: string;
  amount: number;
  description?: string;
}

const obtenerRequiredDocuments = async (token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/required_documents`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error obteniendo documentos requeridos";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {
      // Si no es JSON, ignora
    }
    throw new Error(errorMsg);
  }
  const data = await res.json();
  // Mapeo de campos para compatibilidad con frontend
  if (Array.isArray(data)) {
    return data.map((doc: any) => ({
      id_required_document: doc.id_required_documents,
      name: doc.name_required_documents,
      amount: doc.amount,
      description: doc.description_required_documents ?? ""
    }));
  }
  if (Array.isArray(data.data)) {
    return data.data.map((doc: any) => ({
      id_required_document: doc.id_required_documents,
      name: doc.name_required_documents,
      amount: doc.amount,
      description: doc.description_required_documents ?? ""
    }));
  }
  return [];
};

const crearRequiredDocument = async (data: RequiredDocumentData, token: string) => {
  // Mapear los datos al formato esperado por el backend
  const payload: any = {
    name_required_documents: data.name,
    amount: data.amount,
  };
  if (data.description) payload.description_required_documents = data.description;
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/required_documents`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let errorMsg = "Error creando documento requerido";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {
      // Si no es JSON, ignora
    }
    throw new Error(errorMsg);
  }
  return res.json();
};

const modificarRequiredDocument = async (id: number, data: RequiredDocumentData, token: string) => {
  // Mapear los datos al formato esperado por el backend
  const payload: any = {
    name_required_documents: data.name,
    amount: data.amount,
  };
  if (data.description) payload.description_required_documents = data.description;
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/required_documents/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let errorMsg = "Error modificando documento requerido";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {
      // Si no es JSON, ignora
    }
    throw new Error(errorMsg);
  }
  return res.json();
};

const eliminarRequiredDocument = async (id: number, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/required_documents/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error eliminando documento requerido";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {
      // Si no es JSON, ignora
    }
    throw new Error(errorMsg);
  }
  return res.json();
};

export { obtenerRequiredDocuments, crearRequiredDocument, modificarRequiredDocument, eliminarRequiredDocument };
