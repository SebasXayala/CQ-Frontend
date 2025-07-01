"use server";

const obtenerRoles = async (token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/roles`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error("Error obteniendo roles");
  }
  return res.json();
};

const crearRol = async (data: any, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/roles`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    let errorMsg = "Error creando rol";
    try {
      const errorBody = await res.json();
      errorMsg += ": " + (errorBody?.message || JSON.stringify(errorBody));
    } catch {}
    throw new Error(errorMsg);
  }
  return res.json();
};

const modificarRol = async (id: number, data: any, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/roles/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error("Error modificando rol");
  }
  return res.json();
};

const eliminarRol = async (id: number, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/roles/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    // Mostrar el error real del backend si existe
    let errorMsg = "Error eliminando rol";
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

export { obtenerRoles, crearRol, modificarRol, eliminarRol };
