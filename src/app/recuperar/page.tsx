"use client"
import type React from "react"
import Link from "next/link"
import { useState } from "react"

export default function RecuperarPage() {
    const [email, setEmail] = useState("")
    const [enviado, setEnviado] = useState(false)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setEnviado(true)
    }

    return (
        <div className="min-h-screen flex bg-blue-100">
            {/* Left side - Teal background */}
            <div className="w-1/2 bg-teal-400" />

            {/* Right side - Form */}
            <div className="w-1/2 flex items-center justify-center">
                <div className="w-full max-w-md p-8">
                    {!enviado ? (
                        <>
                            <h1 className="text-4xl font-normal mb-16 text-center text-gray-900">Café Quindío</h1>
                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div>
                                    <label className="block text-sm mb-1 text-gray-700" htmlFor="email">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-2 rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400"
                                        required
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full py-2 bg-gray-800 text-white rounded-md shadow-md hover:bg-gray-900 transition"
                                >
                                    Recuperar Contraseña
                                </button>
                            </form>
                            <div className="mt-6 text-center">
                                <Link href="/" className="text-sm text-gray-600 hover:underline">
                                    Volver al inicio de sesión
                                </Link>
                            </div>
                        </>
                    ) : (
                        <>
                            <h1 className="text-4xl font-normal mb-10 text-center text-gray-900">Café Quindío</h1>
                            <div className="text-center bg-white p-6 rounded-lg shadow-md">
                                <p className="text-green-600 mb-4">Se han enviado las instrucciones de recuperación a tu email.</p>
                                <Link href="/" className="text-teal-600 hover:underline">
                                    Volver al inicio de sesión
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
