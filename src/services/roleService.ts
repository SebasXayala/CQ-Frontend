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
    let errorJson = {};
    try {
      errorJson = await res.json();
    } catch { }
    throw errorJson;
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
    let errorJson = {};
    try {
      errorJson = await res.json();
    } catch { }
    throw errorJson;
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
    let errorJson = {};
    try {
      errorJson = await res.json();
    } catch { }
    throw errorJson;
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
    let errorJson = {};
    try {
      errorJson = await res.json();
    } catch { }
    throw errorJson;
  }
  return res.json();
};

export { obtenerRoles, crearRol, modificarRol, eliminarRol };
