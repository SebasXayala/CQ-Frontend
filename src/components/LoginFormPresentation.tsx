import { FormEventHandler } from "react"
import { FieldErrors, UseFormRegister } from "react-hook-form"

interface LoginForm {
    email: string;
    password: string;
}

interface LoginFormProps {
    onSubmit: FormEventHandler<HTMLFormElement>
    errors: FieldErrors<LoginForm>
    register: UseFormRegister<LoginForm>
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
                className="btn-login"
                disabled={isLoading}
            >
                {isLoading ? "Cargando..." : "Iniciar sesión"}
            </button>
        </form>
    )
}
