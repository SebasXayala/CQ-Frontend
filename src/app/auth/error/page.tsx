'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';

function ErrorContent() {
    const searchParams = useSearchParams();
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const errorParam = searchParams.get('error');
        setError(errorParam || 'Unknown error');
    }, [searchParams]);

    const getErrorMessage = (error: string) => {
        switch (error) {
            case 'Configuration':
                return 'Hay un problema con la configuración del servidor. Por favor, contacte al administrador.';
            case 'AccessDenied':
                return 'Acceso denegado. No tiene permisos para acceder a esta aplicación.';
            case 'Verification':
                return 'Error de verificación. El token puede haber expirado.';
            case 'CredentialsSignin':
                return 'Credenciales inválidas. Por favor, verifique su email y contraseña.';
            default:
                return 'Ha ocurrido un error durante el proceso de autenticación.';
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Error de Autenticación
                    </h2>
                    <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-red-800">
                                    {getErrorMessage(error)}
                                </h3>
                                {error && (
                                    <div className="mt-2 text-sm text-red-700">
                                        <p>Código de error: {error}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="mt-6">
                        <Link
                            href="/"
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Volver al inicio
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function AuthError() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Cargando...</p>
                </div>
            </div>
        }>
            <ErrorContent />
        </Suspense>
    );
}
