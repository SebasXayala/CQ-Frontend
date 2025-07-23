import { Users, Shield, UserCircle, Briefcase, FileText } from "lucide-react";
import React from "react";
import { useRouter } from "next/navigation";

export type AdminMenuOption = "usuarios" | "roles" | "perfiles" | "cargos" | "documentos"| "candidato";

interface Option {
  key: AdminMenuOption;
  label: string;
  icon: React.ReactNode;
}

const options: Option[] = [
  { key: "usuarios", label: "Usuarios", icon: <Users className="w-5 h-5" /> },
  { key: "roles", label: "Roles", icon: <Shield className="w-5 h-5" /> },
  { key: "perfiles", label: "Perfiles", icon: <UserCircle className="w-5 h-5" /> },
  { key: "cargos", label: "Cargos", icon: <Briefcase className="w-5 h-5" /> },
  { key: "documentos", label: "Documentos", icon: <FileText className="w-5 h-5" /> },
  { key: "candidato", label: "Candidatos", icon: <Users className="w-5 h-5" /> },
];

interface AdminSideMenuProps {
  active: AdminMenuOption;
  onChange: (key: AdminMenuOption) => void;
  className?: string;
}

export default function AdminSideMenu({ active, onChange, className }: AdminSideMenuProps) {
  const router = useRouter();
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
          className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors border ${active === opt.key ? "border-[#25ABB9] bg-blue-50 text-[#25ABB9]" : "border-transparent text-gray-700 hover:bg-gray-50"}`}
          onClick={() => {
            onChange(opt.key);
            if (opt.key === "usuarios") {
              router.push("/administrador/usuario");
            } else if (opt.key === "documentos") {
              router.push("/administrador/documentos");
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
