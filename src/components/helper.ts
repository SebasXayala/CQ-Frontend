'use client';

import { Router } from "lucide-react";
import { signIn } from "next-auth/react"

export const loginAction = async (email: string, password: string) => {
  // Use NextAuth's signIn for credentials
  const result = await signIn("credentials", {
    redirect: false,
    email,
    password,
  })
  console.log("Response from loginAction (next-auth):", result)
  return result
}

export function redirectIfStatus200(status: number, router: any, path: string) {
  if (status === 200) {
    router.push(path);
  }
}