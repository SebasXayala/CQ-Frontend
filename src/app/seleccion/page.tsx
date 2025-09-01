"use client"

import React, { useState, useRef, useEffect } from "react"
import { useSession } from "next-auth/react"
import Sidebar from "@/components/sidebar"
import ProtectedLayout from "@/components/ProtectedLayout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Copy, Check, LinkIcon } from "lucide-react"
import { obtenerCargos } from "@/services/positionService"
import { obtenerPerfiles } from "@/services/profileService"
import { obtenerFolders, crearFolder } from "@/services/folderService"
import { obtenerCandidatos } from "@/services/candidateService"
import { z } from "zod";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

interface Carpeta {
  id: string
  nombre: string
  tipoDocumento: string
  cedula: string
  cargo: string
  tipoPersonal: string
  fechaCreacion: string
  celular: string
  email: string
  estado: string
  enlace: string
}

const candidateSchema = z.object({
  campo1: z.string().min(5, "El nombre debe tener mínimo 5 caracteres").max(50, "El nombre debe tener máximo 50 caracteres"),
  campo2: z.string().min(1, "El número de identificación es obligatorio").max(10, "El número de identificación debe tener máximo 10 caracteres"),
  cargo: z.string().min(1, "El cargo es obligatorio"),
  tipoDocumento: z.string().min(1, "El tipo de documento es obligatorio"),
  tipoPersonal: z.string().min(1, "El perfil es obligatorio"),
  celular: z.string()
    .min(10, "El celular debe tener 10 dígitos")
    .max(10, "El celular debe tener 10 dígitos")
    .regex(/^\d{10}$/, "El celular debe ser numérico y tener 10 dígitos"),
  email: z.string().email("El correo electrónico no es válido").max(50, "El correo electrónico debe tener máximo 100 caracteres"),
});

export default function SeleccionPage() {
  const [isOpen, setIsOpen] = useState(false)
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false)
  const [carpetas, setCarpetas] = useState<Carpeta[]>([])
  const [currentLink, setCurrentLink] = useState<{ link: string; password?: string; alert?: string; note?: string } | "">("")
  const [copied, setCopied] = useState(false)
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const linkInputRef = useRef<HTMLInputElement>(null)
  const { data: session } = useSession()

  const [formData, setFormData] = useState({
    campo1: "",
    campo2: "",
    cargo: "",
    tipoDocumento: "",
    tipoPersonal: "",
    celular: "",
    email: "",
  })

  const [cargosDisponibles, setCargosDisponibles] = useState<{ id_position: string, name: string }[]>([])
  const [perfilesDisponibles, setPerfilesDisponibles] = useState<{ id_profile: string, name: string }[]>([])

  // Cargar cargos disponibles
  useEffect(() => {
    const fetchCargos = async () => {
      const token = (session as { accessToken?: string })?.accessToken;
      if (!token) return;
      try {
        const cargos = await obtenerCargos(token);
        setCargosDisponibles(Array.isArray(cargos) ? cargos : cargos.data || []);
      } catch {
        setCargosDisponibles([]);
      }
    };
    fetchCargos();
  }, [session]);

  // Cargar perfiles disponibles
  useEffect(() => {
    const fetchPerfiles = async () => {
      const token = (session as { accessToken?: string })?.accessToken;
      if (!token) return;
      try {
        const perfiles = await obtenerPerfiles(token);
        setPerfilesDisponibles(Array.isArray(perfiles) ? perfiles : perfiles.data || []);
      } catch {
        setPerfilesDisponibles([]);
      }
    };
    fetchPerfiles();
  }, [session]);

  useEffect(() => {
    const fetchData = async () => {
      const token = (session as { accessToken?: string })?.accessToken;
      if (!token) return;
      try {
        // Obtener carpetas y mapear id_candidate -> id_folder
        const folders = await obtenerFolders(token);
        const folderMap: Record<string, string> = {};
        let listaFolders = [];
        if (Array.isArray(folders)) {
          listaFolders = folders;
        } else if (folders && Array.isArray(folders.data)) {
          listaFolders = folders.data;
        } else {
          listaFolders = [];
        }
        listaFolders.forEach((folder: any) => {
          if (folder.id_candidate && folder.id_folder) {
            folderMap[folder.id_candidate] = folder.id_folder;
          }
        });

        // Obtener candidatos y relacionar con id_folder
        const candidatos = await obtenerCandidatos(token);
        let listaCandidatos = [];
        if (Array.isArray(candidatos)) {
          listaCandidatos = candidatos;
        } else if (candidatos && Array.isArray(candidatos.data)) {
          listaCandidatos = candidatos.data;
        } else if (candidatos && Array.isArray(candidatos.results)) {
          listaCandidatos = candidatos.results;
        } else {
          listaCandidatos = [];
        }
        const carpetasAdaptadas = listaCandidatos.map((candidato: any) => ({
          id: folderMap[candidato.id_candidate]?.toString() || "", // id_folder relacionado
          nombre: candidato.name || "",
          cedula: candidato.identifier || "",
          cargo: candidato.position?.name || "",
          tipoDocumento: candidato.identifier_type || "",
          tipoPersonal: candidato.profile?.name || "",
          fechaCreacion: candidato.creation_date ? new Date(candidato.creation_date).toLocaleDateString("es-ES") : "",
          celular: candidato.phone || "",
          email: candidato.email || "",
          estado: candidato.candidate_status?.status || "",
          enlace: `/subida`,
        }));
        setCarpetas(carpetasAdaptadas);
      } catch (error) {
        console.error("Error obteniendo candidatos o carpetas:", error);
      }
    };
    fetchData();
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFormErrors({});
    // Validar con Zod
    const result = candidateSchema.safeParse(formData);
    if (!result.success) {
      const errors: { [key: string]: string } = {};
      result.error.errors.forEach(err => {
        if (err.path[0]) errors[err.path[0]] = err.message;
      });
      setFormErrors(errors);
      return;
    }

    const token = (session as { accessToken?: string })?.accessToken

    if (!token) {
      console.error("Error: No hay token de autenticación")
      return
    }

    if (cargosDisponibles.length === 0 || perfilesDisponibles.length === 0) {
      console.error("Error: Los datos de cargos o perfiles no están cargados.")
      return
    }

    const idPosition = cargosDisponibles.find((cargo) => cargo.name === formData.cargo)?.id_position
    const idProfile = perfilesDisponibles.find((perfil) => perfil.name === formData.tipoPersonal)?.id_profile

    if (!idPosition || !idProfile) {
      console.error("Error: No se pudo encontrar el ID del cargo o perfil seleccionado.")
      return
    }

    const payload = {
      candidateData: {
        name: formData.campo1,
        identifier: formData.campo2,
        identifier_type: formData.tipoDocumento,
        email: formData.email,
        phone: formData.celular,
        profile: idProfile,
        position: idPosition
      }
    }


    try {
      console.log("Payload enviado al servidor:", payload)
      const folderResponse = await crearFolder(payload, token)
      console.log("Respuesta folderService:", folderResponse)

      let candidatePassword = "";
      let candidateAlert = "";
      let candidateNote = "";
      if (folderResponse?.data?.candidateCredentials) {
        candidatePassword = folderResponse.data.candidateCredentials.password || "";
        candidateAlert = folderResponse.data.candidateCredentials.alert || "";
        candidateNote = folderResponse.data.candidateCredentials.note || "";
      }

      try {
        const candidatos = await obtenerCandidatos(token);
        let listaCandidatos = [];
        if (Array.isArray(candidatos)) {
          listaCandidatos = candidatos;
        } else if (candidatos && Array.isArray(candidatos.data)) {
          listaCandidatos = candidatos.data;
        } else if (candidatos && Array.isArray(candidatos.results)) {
          listaCandidatos = candidatos.results;
        } else {
          listaCandidatos = [];
        }
        const carpetasAdaptadas = listaCandidatos.map((candidato: any) => ({
          id: candidato.id_candidate?.toString() || candidato.id?.toString() || "",
          nombre: candidato.name || "",
          cedula: candidato.identifier || "",
          cargo: candidato.position?.name || "",
          tipoDocumento: candidato.identifier_type || "",
          tipoPersonal: candidato.profile?.name || "",
          fechaCreacion: candidato.creation_date ? new Date(candidato.creation_date).toLocaleDateString("es-ES") : "",
          celular: candidato.phone || "",
          email: candidato.email || "",
          estado: candidato.candidate_status?.status || "",
          enlace: `/subida`,
        }));
        setCarpetas(carpetasAdaptadas);
      } catch (error) {
        console.error("Error refrescando candidatos:", error);
      }
      setIsOpen(false)
      setCurrentLink({
        link: "https://main.d1l70wxl8e697w.amplifyapp.com/candidate",
        password: candidatePassword,
        alert: candidateAlert,
        note: candidateNote
      });
      setIsLinkDialogOpen(true)
      setFormData({
        campo1: "",
        campo2: "",
        cargo: "",
        tipoDocumento: "",
        tipoPersonal: "",
        celular: "",
        email: "",
      })
      console.log("Candidato creado y lista actualizada")
    } catch (error: any) {
      let msg = "Ocurrió un error al crear el candidato.";
      if (error instanceof Error) {
        try {
          const parsed = JSON.parse(error.message);
          if (parsed && parsed.message) msg = parsed.message;
        } catch {
          msg = error.message;
        }
      }
      setErrorMsg(msg);
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const copyToClipboard = () => {
    if (linkInputRef.current) {
      linkInputRef.current.select()
      document.execCommand("copy")
      setCopied(true)

      setTimeout(() => {
        setCopied(false)
      }, 2000)
    }
  }

  return (
    <ProtectedLayout>
      <div className="flex min-h-screen w-full">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Selección</h1>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="btn-gh">
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Candidato
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Crear Nueva Carpeta</DialogTitle>
                  {errorMsg && (
                    <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                      {errorMsg}
                    </div>
                  )}
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="campo1">Nombre</Label>
                    <Input
                      id="campo1"
                      value={formData.campo1}
                      onChange={(e) => handleInputChange("campo1", e.target.value)}
                      placeholder="Ingrese el nombre"
                      required
                    />
                    {formErrors.campo1 && <p className="text-xs text-red-600 mt-1">{formErrors.campo1}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label>Tipo de Documento</Label>
                    <Select
                      value={formData.tipoDocumento}
                      onValueChange={(value: string) => handleInputChange("tipoDocumento", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione tipo de documento" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cédula de Ciudadanía">Cédula de Ciudadanía</SelectItem>
                        <SelectItem value="Pasaporte">Pasaporte</SelectItem>
                        <SelectItem value="Cédula de Extranjería">Cédula de Extranjería</SelectItem>
                        <SelectItem value="Permiso de protección temporal">Permiso de protección temporal</SelectItem>
                      </SelectContent>
                    </Select>
                    {formErrors.tipoDocumento && <p className="text-xs text-red-600 mt-1">{formErrors.tipoDocumento}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="campo2">Número de Identificación</Label>
                    <Input
                      id="campo2"
                      value={formData.campo2}
                      onChange={(e) => handleInputChange("campo2", e.target.value)}
                      placeholder="Ingrese el número de identificación"
                      required
                    />
                    {formErrors.campo2 && <p className="text-xs text-red-600 mt-1">{formErrors.campo2}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="celular">Celular</Label>
                    <Input
                      id="celular"
                      value={formData.celular}
                      onChange={(e) => handleInputChange("celular", e.target.value)}
                      placeholder="Ingrese el número de celular"
                      required
                    />
                    {formErrors.celular && <p className="text-xs text-red-600 mt-1">{formErrors.celular}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="Ingrese el email"
                      required
                    />
                    {formErrors.email && <p className="text-xs text-red-600 mt-1">{formErrors.email}</p>}
                  </div>

                  <div className="space-y-3">
                    <Label>Cargo</Label>
                    <Select value={formData.cargo} onValueChange={(value: string) => handleInputChange("cargo", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione el cargo" />
                      </SelectTrigger>
                      <SelectContent>
                        {cargosDisponibles.map((cargo) => (
                          <SelectItem key={cargo.id_position} value={cargo.name}>
                            {cargo.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formErrors.cargo && <p className="text-xs text-red-600 mt-1">{formErrors.cargo}</p>}
                  </div>
                  <div className="space-y-3">
                    <Label>Perfil</Label>
                    <Select value={formData.tipoPersonal} onValueChange={(value: string) => handleInputChange("tipoPersonal", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione el perfil" />
                      </SelectTrigger>
                      <SelectContent>
                        {perfilesDisponibles.map((perfil) => (
                          <SelectItem key={perfil.id_profile} value={perfil.name}>
                            {perfil.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formErrors.tipoPersonal && <p className="text-xs text-red-600 mt-1">{formErrors.tipoPersonal}</p>}
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" className="btn-gh">
                      Crear Candidato
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Enlace de la Carpeta</DialogTitle>
              </DialogHeader>
              <div className="mt-4">
                {errorMsg && (
                  <div className="mb-3 p-2 bg-red-100 text-red-700 rounded border border-red-200">
                    {errorMsg}
                  </div>
                )}
                <p className="text-sm text-gray-600 mb-3">
                  La carpeta ha sido creada exitosamente. Puedes compartir el siguiente enlace:
                </p>
                <div className="flex items-center space-x-2 mb-4">
                  <div className="relative flex-1">
                    <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input ref={linkInputRef} value={typeof currentLink === "string" ? currentLink : currentLink.link} readOnly className="pl-9 pr-10" />
                  </div>
                  <Button onClick={copyToClipboard} variant="outline" className="flex items-center gap-1">
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Copiar</span>
                      </>
                    )}
                  </Button>
                </div>
                {/* Mostrar credenciales si existen */}
                {typeof currentLink !== "string" && currentLink.password && (
                  <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-sm font-semibold text-yellow-800 mb-2">Credenciales para subir documentos:</p>
                    <div className="flex items-center gap-2 mb-2">
                      <Input
                        value={currentLink.password}
                        readOnly
                        className="font-mono bg-gray-100 px-2 py-1 rounded text-gray-800 w-auto"
                        style={{ maxWidth: '180px' }}
                      />
                      <Button size="sm" variant="outline" onClick={() => {
                        navigator.clipboard.writeText(currentLink.password || "");
                        setCopiedPassword(true);
                        setTimeout(() => setCopiedPassword(false), 2000);
                      }} className="flex items-center gap-1">
                        {copiedPassword ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Copiar contraseña</span>
                          </>
                        )}
                      </Button>
                    </div>
                    {currentLink.alert && <p className="text-xs text-yellow-700 mb-1">{currentLink.alert}</p>}
                    {currentLink.note && <p className="text-xs text-yellow-700 italic">{currentLink.note}</p>}
                  </div>
                )}
              </div>
              <div className="flex justify-end mt-4">
                <Button onClick={() => setIsLinkDialogOpen(false)} className="btn-gh">
                  Cerrar
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* ======== LISTAS POR PESTAÑAS ======== */}
          <div className="bg-white p-6 rounded-lg shadow-sm border" style={{ maxHeight: "700px" }}>
            <p className="text-gray-600 mb-6">Gestión de selección de candidatos.</p>

            {(() => {
              const TABS = [
                { key: "todos", label: "Todos", showAll: true },
                { key: "subida", label: "Subida" },
                { key: "revision", label: "Revisión" },
                { key: "rechazado", label: "Rechazado" },
                { key: "contratado", label: "Contratado" },
                { key: "refrendado", label: "Refrendado" },
              ] as const;

              const normalize = (s?: string) =>
                (s ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

              const counts: Record<string, number> = {};
              for (const t of TABS) counts[t.key] = 0;
              for (const c of carpetas) {
                const k = normalize(c.estado);
                const tabKey = ["subida", "revision", "rechazado", "contratado", "refrendado"].includes(k) ? k : "todos";
                counts["todos"]++;
                if (tabKey !== "todos") counts[tabKey]++;
              }

              const Table = ({ data }: { data: Carpeta[] }) => (
                <div className="overflow-x-auto rounded-lg border" style={{ maxHeight: "560px" }}>
                  <table className="min-w-full">
                    <thead className="bg-gray-100 sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Documento</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Cargo</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Celular</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Correo</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Estado</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((carpeta: Carpeta, idx: number) => (
                        <tr key={carpeta.id || carpeta.cedula} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                          <td className="px-6 py-4 text-sm text-gray-900">{carpeta.cedula}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">{carpeta.nombre}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">{carpeta.cargo}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">{carpeta.celular}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">{carpeta.email}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">{carpeta.estado}</td>
                          <td className="px-6 py-4 text-sm text-gray-900 flex gap-2">
                            <Button
                              className="btn-gh"
                              onClick={() => { window.location.href = `/seleccion/${carpeta.id}`; }}
                            >
                              Carrusel
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {data.length === 0 && (
                        <tr>
                          <td className="px-6 py-8 text-sm text-gray-500" colSpan={7}>
                            No hay candidatos en este estado.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              );

              const byTab = (key: string) =>
                key === "todos"
                  ? carpetas
                  : carpetas.filter(c => normalize(c.estado) === key);

              return (
                <Tabs defaultValue="todos" className="w-full">
                  <TabsList className="flex flex-wrap gap-2 mb-4">
                    {TABS.map(t => (
                      <TabsTrigger
                        key={t.key}
                        value={t.key}
                        className="inline-flex items-center gap-2 data-[state=active]:bg-cyan-600 data-[state=active]:text-white data-[state=active]:shadow data-[state=active]:font-bold"
                      >
                        {t.label}
                        <Badge variant="secondary">{counts[t.key]}</Badge>
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  {TABS.map(t => (
                    <TabsContent key={t.key} value={t.key} className="mt-0">
                      <Table data={byTab(t.key)} />
                    </TabsContent>
                  ))}
                </Tabs>
              );
            })()}
          </div>
        </main>
      </div>
    </ProtectedLayout>
  )
}
