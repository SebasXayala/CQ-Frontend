"use server";

interface ProfileData {
  name: string;
}

const crearPerfil = async (data: ProfileData, token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    let errorMsg = "Error creando perfil";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {
      // Si no es JSON, ignora
    }
    throw new Error(errorMsg);
  }
  return res.json();
  
};

const obtenerPerfiles = async (token: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profile`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMsg = "Error obteniendo perfiles";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {
      // Si no es JSON, ignora
    }
    throw new Error(errorMsg);
  }
  return res.json();
};

const modificarPerfil = async (id: number, data: ProfileData, token: string) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/profile/${id}`,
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
    let errorMsg = "Error modificando perfil";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {
      // Si no es JSON, ignora
    }
    throw new Error(errorMsg);
  }
  return res.json();
};

const eliminarPerfil = async (id: number, token: string) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/profile/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  if (!res.ok) {
    let errorMsg = "Error eliminando perfil";
    try {
      const errorBody = await res.json();
      if (errorBody?.message) {
        if (Array.isArray(errorBody.message)) {
          errorMsg = errorBody.message.join(". ");
        } else {
          errorMsg = errorBody.message;
        }
      }
    } catch {
      // Si no es JSON, ignora
    }
    throw new Error(errorMsg);
  }
  return res.json();
};

export { crearPerfil, obtenerPerfiles, modificarPerfil, eliminarPerfil };
