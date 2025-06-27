"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginWithNextAuth } from "./nextAuthHelper"
import { LoginFormPresentation } from "./LoginFormPresentation"
import type { LoginForm } from "./types"
import { redirectIfStatus200 } from "./helper"
import { getToken } from "next-auth/jwt"
import { useSession } from "next-auth/react"

// Zod schema for login form
const loginSchema = z.object({
  email: z.string().email({ message: "Email inválido" }),
  password: z.string().min(6, { message: "La contraseña debe tener al menos 6 caracteres" })
})

export default function LoginPage() {
  const router = useRouter()
  const { data: session } = useSession(); 

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data: LoginForm) => {
    if (!data.email || !data.password) return
    const responseLogin = await loginWithNextAuth(data.email, data.password)
    if (responseLogin?.error) {
      alert("Error de inicio de sesión: " + responseLogin.error)
      return
    }
    if (responseLogin && !responseLogin.error) {
      redirectIfStatus200(responseLogin.status, router, "/dashboard")
      }
  }

  return (
    <div className="min-h-screen flex bg-blue-100">
      {/* Puedes mostrar el token para pruebas */}
      {(session && (session as any).accessToken) && (
        <div className="fixed top-0 left-0 bg-white text-black p-2 z-50">
          Token: {(session as any).accessToken}
        </div>
      )}
      {/* Left side */}
      <div className="w-1/2 bg-teal-400 flex items-center justify-center">
        <div className="p-8 text-white">
          <h1 className="text-5xl font-bold mb-4">Café Quindío</h1>
        </div>
      </div>
      {/* Right side */}
      <div className="w-1/2 flex items-center justify-center">
        <div className="w-full max-w-md p-8">
          <h1 className="text-4xl font-normal mb-10 text-center text-gray-900">Café Quindío</h1>
          <LoginFormPresentation
            onSubmit={handleSubmit(onSubmit)}
            errors={errors}
            register={register}
            isLoading={isSubmitting}
          />
          <div className="mt-4 flex items-center justify-between text-xs text-gray-700">
            <span>¿Olvidaste tu contraseña?</span>
            <Link href="/recuperar" className="font-bold text-gray-900">
              Recuperar contraseña
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
