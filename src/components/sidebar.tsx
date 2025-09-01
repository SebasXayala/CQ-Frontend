"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  LogOut,
  BarChart3,
  Users,
  Folder,
  Settings,
  ChevronLeft,
  ChevronRight
} from "lucide-react"

import "../styles/globals.css"

interface NavItemProps {
  href: string
  icon: React.ReactNode
  text: string
}

function NavItem({ href, icon, text }: NavItemProps) {
  const pathname = usePathname()
  const isActive = pathname === href

  return (
    <Link
      href={href}
      className={`side-menu-link ${isActive ? "side-menu-link-active" : ""}`}
    >
      <span className="side-menu-icon">{icon}</span>
      <span className="side-menu-text">{text}</span>
    </Link>
  )
}

export default function Sidebar() {
  const [open, setOpen] = useState(true)

  return (
    <aside className={`side-menu${open ? "" : " side-menu-closed"}`}>
      <button className="side-menu-toggle" onClick={() => setOpen(!open)}>
        {open ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>
      <div className="side-menu-content">
        <Image
          src="/assets/Logo_cq_azul_letras.jpg"
          alt="Café Quindío"
          className="side-menu-logo"
          width={150}
          height={75}
          priority
        />
        <nav className="side-menu-nav">
          <NavItem href="/dashboard" icon={<BarChart3 size={20} />} text="Dashboard" />
          <NavItem href="/seleccion" icon={<Users size={20} />} text="Selección de Candidatos" />
          <NavItem href="/repositorio" icon={<Folder size={20} />} text="Repositorio" />
          <NavItem href="/administrador/usuario" icon={<Settings size={20} />} text="Administración" />
        </nav>
        <div className="side-menu-bottom">
          <button
            className="side-menu-link side-menu-logout w-full text-left"
            onClick={() => {
              // Importar signOut dinámicamente y asegurar redirección al login
              import('next-auth/react').then(({ signOut }) => {
                signOut({
                  callbackUrl: '/',
                  redirect: true
                });
              });
            }}
          >
            <span className="side-menu-icon">
              <LogOut size={20} />
            </span>
            <span className="side-menu-text">Cerrar sesión</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
