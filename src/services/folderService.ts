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

const crearFolder = async (data: FolderData, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/folder`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorBody = await res.text();
    console.error("Error al crear folder. Status:", res.status, "Body:", errorBody);
    throw new Error("Error creando folder");
  }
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
    throw new Error(`Error obteniendo folders: ${res.status} ${res.statusText}`);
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
    const errorBody = await res.text();
    console.error("Error al modificar folder. Status:", res.status, "Body:", errorBody);
    throw new Error("Error modificando folder");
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
      errorMsg += ": " + (errorBody?.message || JSON.stringify(errorBody));
    } catch {
      // Si no es JSON, ignora
    }
    throw new Error(errorMsg);
  }
  return res.json();
};

export { crearFolder, obtenerFolders, modificarFolder, eliminarFolder };
