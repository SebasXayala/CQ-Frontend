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
    const errorBody = await res.text(); // intenta leer el body aunque sea texto plano
    console.error("Error al crear perfil. Status:", res.status, "Body:", errorBody);
    throw new Error("Error creando perfil");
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
    throw new Error("Error obteniendo perfiles");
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
    throw new Error("Error modificando perfil");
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
    // Intenta mostrar el error real del backend para depuración
    let errorMsg = "Error eliminando perfil";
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

export { crearPerfil, obtenerPerfiles, modificarPerfil, eliminarPerfil };
