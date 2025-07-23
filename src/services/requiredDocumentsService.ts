const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL + "/required_documents";

interface RequiredDocumentData {
  name: string;
  description?: string;
}

export async function obtenerRequiredDocuments(token: string) {
  const res = await fetch(API_URL, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Error al obtener documentos requeridos");
  return await res.json();
}

export async function crearRequiredDocument(data: RequiredDocumentData, token: string) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear documento requerido");
  return await res.json();
}

export async function modificarRequiredDocument(id: number, data: RequiredDocumentData, token: string) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al modificar documento requerido");
  return await res.json();
}

export async function eliminarRequiredDocument(id: number, token: string) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Error al eliminar documento requerido");
  return true;
}
