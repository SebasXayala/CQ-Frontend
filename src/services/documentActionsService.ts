// Servicios para acciones de documentos (aceptar, refrendar, etc)
// Implementa aquí los métodos para consumir los nuevos endpoints

export async function aceptarDocumento(params: any) {
    // params: { id_document, token }
    const { id_document, token } = params;
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/document/${id_document}/status-accepted`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
    if (!response.ok) {
        let errorMsg = 'Error al aceptar documento';
        try {
            const errorBody = await response.json();
            if (errorBody?.message) {
                if (Array.isArray(errorBody.message)) {
                    errorMsg = errorBody.message.join('. ');
                } else {
                    errorMsg = errorBody.message;
                }
            }
        } catch { }
        throw new Error(errorMsg);
    }
    return response.json();
}

export async function refrendarDocumento(params: any) {
    // params: { id_document, descripcion, token }
    const { id_document, descripcion, token } = params;
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/document/${id_document}/special-endorsed`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ description: descripcion }),
    });
    if (!response.ok) {
        let errorMsg = 'Error al refrendar documento';
        try {
            const errorBody = await response.json();
            if (errorBody?.message) {
                if (Array.isArray(errorBody.message)) {
                    errorMsg = errorBody.message.join('. ');
                } else {
                    errorMsg = errorBody.message;
                }
            }
        } catch { }
        throw new Error(errorMsg);
    }
    return response.json();
}

// Finalizar revisión (cambiar status a 'hired')
export async function finalizarRevision(id: string, token?: string) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate/${id}/status-to-hired`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
    if (!response.ok) {
        let errorMsg = 'Error al finalizar revisión';
        try {
            const errorBody = await response.json();
            if (errorBody?.message) {
                if (Array.isArray(errorBody.message)) {
                    errorMsg = errorBody.message.join('. ');
                } else {
                    errorMsg = errorBody.message;
                }
            }
        } catch { }
        throw new Error(errorMsg);
    }
    return response.json();
}

// Rechazar candidato (cambiar status a 'rejected')
export async function rechazarCandidato(id: string, token?: string) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/candidate/${id}/status-rejected`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
    if (!response.ok) {
        let errorMsg = 'Error al rechazar candidato';
        try {
            const errorBody = await response.json();
            if (errorBody?.message) {
                if (Array.isArray(errorBody.message)) {
                    errorMsg = errorBody.message.join('. ');
                } else {
                    errorMsg = errorBody.message;
                }
            }
        } catch { }
        throw new Error(errorMsg);
    }
    return response.json();
}