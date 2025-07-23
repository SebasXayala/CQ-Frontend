"use server";

interface CandidateData {
  name: string;
  identifier: string;
  identifier_type: string;
  position: string;
  profile: string;
  candidate_status: number;
}

const crearCandidato = async (data: CandidateData, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

const obtenerCandidatos = async (token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Error obteniendo candidatos: ${res.status} ${res.statusText}`);
  }

  return res.json();
};


const actualizarCandidato = async (id: string, data: Partial<CandidateData>, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
   if (!res.ok) {
    const errorBody = await res.text();
    console.error("Error al modificar candidato. Status:", res.status, "Body:", errorBody);
    throw new Error(errorBody || "Error modificando candidato");
  }
  return res.json();
};

const eliminarCandidato = async (id: string, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error(`Error eliminando candidato: ${res.status} ${res.statusText}`);
  }
  return res.json();
};

export { crearCandidato, obtenerCandidatos, actualizarCandidato, eliminarCandidato };