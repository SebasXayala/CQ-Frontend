"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import '../styles/globals.css'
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
    <div className="login-container">
      {/* Left side */}
      <div className="login-left">
        <div className="login-left-content">
          {/* Puedes dejar vacío o agregar algo si lo deseas */}
        </div>
      </div>
      {/* Right side */}
      <div className="login-right">
        <div className="login-form-container">
          <img
            src="/assets/logo_cq_azul_letras.jpg"
            alt="Café Quindío Logo"
            className="login-logo"
          />
          <LoginFormPresentation
            onSubmit={handleSubmit(onSubmit)}
            errors={errors}
            register={register}
            isLoading={isSubmitting}
          />
          <div className="login-recover-container">
            <span>¿Olvidaste tu contraseña?</span>
            <Link href="/recuperar" className="login-recover-link">
              Recuperar contraseña
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
