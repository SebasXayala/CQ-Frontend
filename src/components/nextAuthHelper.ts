import { signIn } from "next-auth/react"

export const loginWithNextAuth = async (email: string, password: string) => {
    const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
    })
    return result
}
