"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SubidaPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Todos los campos son requeridos");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch("https://cq-backend-production.up.railway.app/api/v1/auth/candidate/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Error de autenticación");
      }
      const data = await res.json();
      // Guardar el perfil y el token en localStorage
      if (data.candidate && data.candidate.profile) {
        localStorage.setItem("candidate_profile", JSON.stringify(data.candidate.profile));
      }
      if (data.access_token) {
        localStorage.setItem("candidate_token", data.access_token);
      }
      router.push("/subida/upload");
    } catch (err: any) {
      setError(err.message || "Error de autenticación");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side: Formulario sobre fondo blanco */}
      <div className="w-[40%] flex items-center justify-center bg-white">
        <div className="w-full max-w-md p-8">
          <img src="/assets/Logo_cq_azul_letras.jpg" alt="Café Quindío" className="mx-auto mb-10" style={{ maxWidth: 220 }} />
          <form
            className="space-y-6"
            onSubmit={handleSubmit}
          >
            <div>
              <label className="block text-sm mb-1 text-gray-700" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="text-gray-900 w-full px-4 py-2 rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400 border border-teal-400"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm mb-1 text-gray-700" htmlFor="password">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                className="text-gray-900 w-full px-4 py-2 rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400 border border-teal-400"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
            {error && (
              <p className="text-red-500 text-xs mt-1">{error}</p>
            )}
            <button
              type="submit"
              className="w-full py-2 bg-teal-500 text-white rounded-md mt-2 shadow-md hover:bg-teal-600 transition text-lg font-semibold"
              disabled={isLoading}
            >
              {isLoading ? "Cargando..." : "Iniciar sesión"}
            </button>
          </form>
        </div>
      </div>
      {/* Right side: Solo fondo */}
      <div
        className="w-[60%] h-full min-h-screen bg-cover bg-no-repeat"
        style={{
          backgroundImage: 'url(/assets/fondo_1_3.jpg)',
          backgroundPosition: 'center',
        }}
      />
    </div>
  );
} 