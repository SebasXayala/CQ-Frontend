// src/services/candidateLoginService.ts

const loginCandidate = async (email: string, password: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/candidate/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.message || "Error de autenticación");
  }
  return res.json();
};

export { loginCandidate };
