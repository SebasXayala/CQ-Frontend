"use server";

interface RoleData {
  name: string;
  description?: string;
}

const obtenerRoles = async (token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/roles`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error obteniendo roles";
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

const crearRol = async (data: RoleData, token: string) => {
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

const modificarRol = async (id: number, data: RoleData, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/roles/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    let errorMsg = "Error modificando rol";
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

const eliminarRol = async (id: number, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/roles/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error eliminando rol";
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

export { obtenerRoles, crearRol, modificarRol, eliminarRol };
