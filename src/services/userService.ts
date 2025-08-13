"use server";

interface UserData {
  email: string;
  password: string;
  id_role: number;
}

const crearUsuario = async (data: UserData, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    let errorMsg = "Error creando usuario";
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

const obtenerUsuarios = async (token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error obteniendo usuarios";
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
    let errorMsg = "Error modificando usuario";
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

const eliminarUsuario = async (id: number, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error eliminando usuario";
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

export { crearUsuario, obtenerUsuarios, modificarUsuario, eliminarUsuario };
