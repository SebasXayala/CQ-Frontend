import { signIn } from "next-auth/react"

export const loginWithNextAuth = async (email: string, password: string) => {
    // Use NextAuth's signIn method with credentials provider
    const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
        token: true, // Ensure token is requested
    })
    return result
}
