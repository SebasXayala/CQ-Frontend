import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
    function middleware(req) {
        // Si hay token válido, continuar
        return NextResponse.next()
    },
    {
        callbacks: {
            authorized: ({ token, req }) => {
                const { pathname } = req.nextUrl

                // Rutas públicas que no requieren autenticación
                const publicRoutes = [
                    '/',
                    '/candidate',
                    '/recuperar',
                    '/auth/error',
                    '/api/auth'
                ]

                // Si es una ruta pública, permitir acceso
                if (publicRoutes.some(route => pathname.startsWith(route))) {
                    return true
                }

                // Para rutas protegidas, verificar que hay token
                return !!token
            },
        },
        pages: {
            signIn: '/',
        },
    }
)

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public assets
         */
        '/((?!api|_next/static|_next/image|favicon.ico|assets|public).*)',
    ],
}
