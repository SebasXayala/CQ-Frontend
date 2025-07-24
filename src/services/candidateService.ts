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
  if (!res.ok) {
    let errorMsg = "Error creando candidato";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {}
    throw new Error(errorMsg);
  }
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
    let errorMsg = "Error obteniendo candidatos";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {}
    throw new Error(errorMsg);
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
    let errorMsg = "Error modificando candidato";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {}
    throw new Error(errorMsg);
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
    let errorMsg = "Error eliminando candidato";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {}
    throw new Error(errorMsg);
  }
  return res.json();
};

export { crearCandidato, obtenerCandidatos, actualizarCandidato, eliminarCandidato };