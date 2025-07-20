"use server";

interface UserData {
  email: string;
  password: string;
  id_role: number;
}

const crearUsuario = async (data: UserData, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/user/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error("Error creando usuario");
  }
  return res.json();
};

const obtenerUsuarios = async (token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error("Error obteniendo usuarios");
  }
  return res.json();
};

const modificarUsuario = async (id: number, data: Partial<UserData>, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error("Error modificando usuario");
  }
  return res.json();
};

const eliminarUsuario = async (id: number, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error("Error eliminando usuario");
  }
  return res.json();
};

export { crearUsuario, obtenerUsuarios, modificarUsuario, eliminarUsuario };
