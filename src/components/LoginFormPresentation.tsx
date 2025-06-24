import type { SubmitHandler } from "react-hook-form"
import type { LoginForm } from "./types"
import { FormEventHandler } from "react"

interface LoginFormProps {
    onSubmit: FormEventHandler<HTMLFormElement>
    errors: Record<string, any>
    register: any
    isLoading?: boolean
}

export function LoginFormPresentation({ onSubmit, errors, register, isLoading }: LoginFormProps) {
    return (
        <form className="space-y-6" onSubmit={onSubmit}>
            <div>
                <label className="block text-sm mb-1 text-gray-700" htmlFor="email">
                    Email
                </label>
                <input
                    id="email"
                    type="text"
                    className="text-gray-900 w-full px-4 py-2 rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400"
                    {...register("email")}
                />
                {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                )}
            </div>
            <div>
                <label className="block text-sm mb-1 text-gray-700" htmlFor="password">
                    Contraseña
                </label>
                <input
                    id="password"
                    type="password"
                    className="text-gray-900 w-full px-4 py-2 rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400"
                    {...register("password")}
                />
                {errors.password && (
                    <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
                )}
            </div>
            <button
                type="submit"
                className="w-full py-2 bg-gray-800 text-white rounded-md mt-2 shadow-md hover:bg-gray-900 transition"
                disabled={isLoading}
            >
                {isLoading ? "Cargando..." : "Iniciar Sesión"}
            </button>
        </form>
    )
}
