"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

interface ProtectedLayoutProps {
    children: React.ReactNode
}

export default function ProtectedLayout({ children }: ProtectedLayoutProps) {
    const { data: session, status } = useSession()
    const router = useRouter()

    useEffect(() => {
        // Si no está autenticado y ya terminó de cargar, redirigir al login
        if (status === "unauthenticated") {
            router.replace("/")
        }
    }, [status, router])

    // Mostrar loading mientras se verifica la sesión
    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
                    <p className="mt-4 text-gray-600">Verificando sesión...</p>
                </div>
            </div>
        )
    }

    // Si no está autenticado, no mostrar nada (se está redirigiendo)
    if (status === "unauthenticated") {
        return null
    }

    // Si está autenticado, mostrar el contenido
    return <>{children}</>
}
