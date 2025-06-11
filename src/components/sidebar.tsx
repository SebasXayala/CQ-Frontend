"use client"
import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "../lib/utils"  
import { LogOut } from "lucide-react"

interface NavItemProps {
    href: string
    children: React.ReactNode
}

function NavItem({href, children}: NavItemProps) {
    const pathname = usePathname()
    const isActive = pathname === href

    return (
        <Link
            href={href}
            className={cn("block py-2 px-4 hover:bg-gray-100 transition-colors", isActive && "font-medium bg-gray-100")}
        >
            {children}
        </Link>
    )
}

export default function Sidebar() {
    return (
        <div className="w-64 h-full border-r bg-white">
            <div className="p-4 border-b">
                <h1 className="text-xl font-bold">Café Quindío</h1>
            </div>
            <nav className="py-2">
                <NavItem href="/dashboard">Dashboard</NavItem>
                <NavItem href="/seleccion">Selección</NavItem>
                <NavItem href="/contratacion">Contratación</NavItem>
                <NavItem href="/digitalizacion">Digitalización</NavItem>
                <NavItem href="/repositorio">Repositorio de Carpetas</NavItem>
                <NavItem href="/calibracion">Calibración de Desempeño</NavItem>
                <NavItem href="/usuarios">Gestión de Usuarios</NavItem>
            </nav>
            <div className="absolute bottom-4 left-0 right-0 px-4">
                <Link
                    href="/"
                    className="flex items-center gap-2 py-2 px-4 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                >
                    <LogOut size={16} />
                    Salir
                </Link>
            </div>
        </div>
    )
}
