// src/services/candidateStatusService.ts

const obtenerCandidateStatus = async (token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate_status`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    }
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.message || "Error al obtener los estados de candidato");
  }
  return res.json();
};

const crearCandidateStatus = async (data: any, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate_status`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const result = await res.json();
    throw new Error(result.message || "Error al crear el estado de candidato");
  }
  return res.json();
};

const actualizarCandidateStatus = async (id: string | number, data: any, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate_status/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const result = await res.json();
    throw new Error(result.message || "Error al actualizar el estado de candidato");
  }
  return res.json();
};

const eliminarCandidateStatus = async (id: string | number, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate_status/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    }
  });
  if (!res.ok) {
    const result = await res.json();
    throw new Error(result.message || "Error al eliminar el estado de candidato");
  }
  return res.json();
};

export {
  obtenerCandidateStatus,
  crearCandidateStatus,
  actualizarCandidateStatus,
  eliminarCandidateStatus
};
