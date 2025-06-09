import React from 'react';

export default function RecoverPage() {
  return (
    <div className="min-h-screen flex bg-blue-100">
      {/* Left side */}
      <div className="w-1/2 bg-teal-400" />
      {/* Right side */}
      <div className="w-1/2 flex items-center justify-center">
        <div className="w-full max-w-md p-8">
          <h1 className="text-4xl font-normal mb-10 text-center text-gray-900">Café Quindío</h1>
          <form className="space-y-6">
            <div>
              <label className="block text-sm mb-1 text-gray-700" htmlFor="usuario">Usuario</label>
              <input
                id="usuario"
                name="usuario"
                type="text"
                className="w-full px-4 py-2 rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-gray-800 text-white rounded-md mt-2 shadow-md hover:bg-gray-900 transition"
            >
              Recuperar Contraseña
            </button>
          </form>
        </div>
      </div>
    </div>
  );
} 