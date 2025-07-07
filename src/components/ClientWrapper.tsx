"use client"

import { useSession } from "next-auth/react"
import { usePathname } from "next/navigation"

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const { status } = useSession()
  const pathname = usePathname()

  const isLoggedIn = status === "authenticated"
  const excludeBackgroundRoutes = ["/", "/registro", "/recuperar"]
  const shouldApplyBackground = isLoggedIn && !excludeBackgroundRoutes.includes(pathname)

  return (
    <div className={shouldApplyBackground ? "app-background" : ""}>
      {children}
    </div>
  )
}
