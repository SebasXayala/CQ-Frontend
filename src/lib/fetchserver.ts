'use server';

export const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000';;

export const fetcherServer = async (url: string, options?: RequestInit) => {

    // get token o coockies session next auth

    const response = await fetch(`${API_URL}${url}`, {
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
