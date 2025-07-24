// src/services/profileDocumentsService.ts

const getDocumentsByProfile = async (profileId: string, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/list_document/profile/${profileId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error("Error obteniendo documentos por perfil");
  }
  return res.json();
};

export { getDocumentsByProfile };
