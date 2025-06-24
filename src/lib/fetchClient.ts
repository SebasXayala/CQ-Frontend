'use client';

const API_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000';

export const fetcherClient = async (url: string, options?: RequestInit) => {

    // get token o coockies session next auth

    const response = await fetch(`${API_URL}/api/${url}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options?.headers,
        },
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "An error occurred");
    }

    return response.json();
};
