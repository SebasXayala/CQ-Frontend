import { Users, Shield, UserCircle, Briefcase, FileText, Folder, Link2, Workflow } from "lucide-react";
import React from "react";
import { useRouter } from "next/navigation";

export type AdminMenuOption = "usuarios" | "roles" | "estado_candidato" | "perfiles" | "cargos" | "documentos" | "candidato" | "carpeta" | "perfiles_documentos";

interface Option {
  key: AdminMenuOption;
  label: string;
  icon: React.ReactNode;
}

const options: Option[] = [
  { key: "usuarios", label: "Usuarios", icon: <Users className="w-5 h-5" /> },
  { key: "roles", label: "Roles", icon: <Shield className="w-5 h-5" /> },
  { key: "estado_candidato", label: "Estados Candidato", icon: <Workflow className="w-5 h-5" /> },
  { key: "perfiles", label: "Perfiles", icon: <UserCircle className="w-5 h-5" /> },
  { key: "cargos", label: "Cargos", icon: <Briefcase className="w-5 h-5" /> },
  { key: "documentos", label: "Documentos", icon: <FileText className="w-5 h-5" /> },
  { key: "candidato", label: "Candidatos", icon: <Users className="w-5 h-5" /> },
  { key: "carpeta", label: "Carpetas", icon: <Folder className="w-5 h-5" /> },
  { key: "perfiles_documentos", label: "Perfiles-Documentos", icon: <Link2 className="w-5 h-5" /> },
];

interface AdminSideMenuProps {
  active: AdminMenuOption;
  onChange: (key: AdminMenuOption) => void;
  className?: string;
}

import { usePathname } from "next/navigation";

export default function AdminSideMenu({ active, onChange, className }: AdminSideMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  // Detectar la opción activa según la ruta
  const getActiveMenu = (): AdminMenuOption => {
    if (pathname?.includes("/administrador/usuarios")) return "usuarios";
    if (pathname?.includes("/administrador/roles")) return "roles";
    if (pathname?.includes("/administrador/estado_candidato")) return "estado_candidato";
    if (pathname?.includes("/administrador/perfiles_documentos")) return "perfiles_documentos";
    if (pathname?.includes("/administrador/perfiles")) return "perfiles";
    if (pathname?.includes("/administrador/cargos")) return "cargos";
    if (pathname?.includes("/administrador/documentos")) return "documentos";
    if (pathname?.includes("/administrador/candidato")) return "candidato";
    if (pathname?.includes("/administrador/carpeta")) return "carpeta";
    return "candidato";
  };
  const activeKey = getActiveMenu();
  return (
    <div className={`w-72 max-w-[450px] bg-white rounded-xl shadow border p-4 flex flex-col gap-2 ${className || ""}`}>
      <input
        type="text"
        placeholder="Buscar..."
        className="mb-4 px-3 py-2 border rounded focus:outline-none"
      />
      {options.map(opt => (
        <button
          key={opt.key}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors border text-[#25ABB9] ${activeKey === opt.key ? "border-[#25ABB9] bg-blue-50" : "border-transparent hover:bg-gray-50"}`}
          onClick={() => {
            onChange(opt.key);
            if (opt.key === "usuarios") {
              router.push("/administrador/usuario");
            } else if (opt.key === "documentos") {
              router.push("/administrador/documentos");
            } else if (opt.key === "perfiles_documentos") {
              router.push("/administrador/perfiles_documentos");
            } else if (opt.key === "carpeta") {
              router.push("/administrador/carpeta");
            } else if (opt.key === "candidato") {
              router.push("/administrador/candidato");
            } else if (opt.key === "estado_candidato") {
              router.push("/administrador/estado_candidato");
            } else {
              router.push(`/administrador/${opt.key}`);
            }
          }}
        >
          {opt.icon} {opt.label}
        </button>
      ))}
    </div>
  );
}
