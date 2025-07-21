"use client"

import React, { useState, useRef, useEffect } from "react"
import { useSession } from "next-auth/react"
import Sidebar from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Copy, Check, LinkIcon } from "lucide-react"
import { obtenerCargos } from "@/services/positionService"
import { obtenerPerfiles } from "@/services/profileService"
import { crearCandidato, obtenerCandidatos } from "@/services/candidateService"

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
  enlace: string
}

export default function SeleccionPage() {
  const [isOpen, setIsOpen] = useState(false)
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false)
  const [carpetas, setCarpetas] = useState<Carpeta[]>([])
  const [currentLink, setCurrentLink] = useState("")
  const [copied, setCopied] = useState(false)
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

  useEffect(() => {
    const fetchData = async () => {
      const token = (session as { accessToken?: string })?.accessToken
      if (!token) return;

      try {
        const cargos = await obtenerCargos(token)
        const perfiles = await obtenerPerfiles(token)
        const candidatos = await obtenerCandidatos(token)

        setCargosDisponibles(cargos.map((cargo: { id_position: string, name: string }) => ({ id_position: cargo.id_position, name: cargo.name })))
        setPerfilesDisponibles(perfiles.map((perfil: { id_profile: string, name: string }) => ({ id_profile: perfil.id_profile, name: perfil.name })))

        setCarpetas(
          candidatos.map((candidato: {
            id_candidate: string;
            name: string;
            identifier: string;
            position: { name: string };
            identifier_type: string;
            candidate_status: { status: string };
            selectionProcess: { start_date: string };
            email: string;
            phone: string;
          }) => ({
            id: candidato.id_candidate,
            nombre: candidato.name,
            cedula: candidato.identifier,
            cargo: candidato.position.name,
            tipoDocumento: candidato.identifier_type,
            tipoPersonal: candidato.candidate_status.status,
            fechaCreacion: new Date(candidato.selectionProcess.start_date).toLocaleDateString("es-ES"),
            celular: candidato.phone,
            email: candidato.email,
            enlace: `localhost:3001/vistaCandidato`,
          }))
        )
      } catch (error) {
        console.error("Error obteniendo datos:", error)
      }
    }
    fetchData()
  }, [session])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = (session as { accessToken?: string })?.accessToken

    if (!token) {
      console.error("Error: No hay token de autenticación")
      return
    }

    if (cargosDisponibles.length === 0 || perfilesDisponibles.length === 0) {
      console.error("Error: Los datos de cargos o perfiles no están cargados.")
      return
    }

    // Encuentra el ID del cargo y perfil seleccionados
    const idPosition = cargosDisponibles.find((cargo) => cargo.name === formData.cargo)?.id_position
    const idProfile = perfilesDisponibles.find((perfil) => perfil.name === formData.tipoPersonal)?.id_profile

    if (!idPosition || !idProfile) {
      console.error("Error: No se pudo encontrar el ID del cargo o perfil seleccionado.")
      return
    }

    const payload = {
      name: formData.campo1,
      identifier: formData.campo2,
      identifier_type: formData.tipoDocumento,
      phone: formData.celular,
      email: formData.email,
      position: idPosition,
      profile: idProfile,
      candidate_status: 1,
    }


    try {
      console.log("Payload enviado al servidor:", payload)

      const candidato = await crearCandidato(payload, token)

      console.log("Respuesta cruda del servidor:", candidato)

      if (candidato && typeof candidato === "object") {
        console.log("Claves de la respuesta:", Object.keys(candidato))
        if (candidato.data) {
          console.log("Claves de candidato.data:", Object.keys(candidato.data))
        }
        if (candidato.candidate) {
          console.log("Claves de candidato.candidate:", Object.keys(candidato.candidate))
        }
      }

      const id_candidate =
        candidato?.id_candidate ??
        candidato?.data?.id_candidate ??
        candidato?.data?.candidate?.id_candidate ??
        candidato?.candidate?.id_candidate

      if (!id_candidate && id_candidate !== 0) {
        console.error(candidato)
        alert(
          "Respuesta: " + JSON.stringify(candidato)
        )
        return
      }

      const nuevoCandidato: Carpeta = {
        id: id_candidate.toString(),
        nombre: candidato.name ?? candidato?.data?.name ?? candidato?.candidate?.name ?? "",
        cedula: candidato.identifier ?? candidato?.data?.identifier ?? candidato?.candidate?.identifier ?? "",
        cargo: candidato.position?.name ?? candidato?.data?.position?.name ?? candidato?.candidate?.position?.name ?? "",
        celular: candidato.phone ?? candidato?.data?.phone ?? candidato?.candidate?.phone ?? "",
        email: candidato.email ?? candidato?.data?.email ?? candidato?.candidate?.email ?? "",
        tipoDocumento: candidato.identifier_type ?? candidato?.data?.identifier_type ?? candidato?.candidate?.identifier_type ?? "",
        tipoPersonal: candidato.candidate_status?.status ?? candidato?.data?.candidate_status?.status ?? candidato?.candidate?.candidate_status?.status ?? "",
        fechaCreacion:
          candidato.selectionProcess?.start_date
            ? new Date(candidato.selectionProcess.start_date).toLocaleDateString("es-ES")
            : candidato?.data?.selectionProcess?.start_date
              ? new Date(candidato.data.selectionProcess.start_date).toLocaleDateString("es-ES")
              : candidato?.candidate?.selectionProcess?.start_date
                ? new Date(candidato.candidate.selectionProcess.start_date).toLocaleDateString("es-ES")
                : "",
        
        enlace: `localhost:3001/vistaCandidato`,
      }

      setCarpetas((prev) => [...prev, nuevoCandidato])
      setIsOpen(false)
      setCurrentLink(nuevoCandidato.enlace)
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
      console.log("Candidato creado:", nuevoCandidato)
    } catch (error) {
      console.error("Error creando candidato:", error)
      alert("Ocurrió un error al crear el candidato. Revisa la consola para más detalles.")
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
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Selección</h1>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Crear Candidato
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Crear Nueva Carpeta</DialogTitle>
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
                    </SelectContent>
                  </Select>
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
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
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
              <p className="text-sm text-gray-600 mb-3">
                La carpeta ha sido creada exitosamente. Puedes compartir el siguiente enlace:
              </p>
              <div className="flex items-center space-x-2">
                <div className="relative flex-1">
                  <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input ref={linkInputRef} value={currentLink} readOnly className="pl-9 pr-10" />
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
            </div>
            <div className="flex justify-end mt-4">
              <Button onClick={() => setIsLinkDialogOpen(false)} className="bg-teal-600 hover:bg-teal-700">
                Cerrar
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <div className="bg-white p-6 rounded-lg shadow-sm border" style={{ maxHeight: "700px" }}>
          <p className="text-gray-600 mb-6">Gestión de selección de candidatos.</p>

          <div className="overflow-x-auto rounded-lg border" style={{ maxHeight: "560px" }}>
            <table className="min-w-full" style={{ maxHeight: "560px" }}>
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Cédula</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nombre</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Cargo</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Celular</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Correo</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Estado</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {carpetas.map((carpeta, idx) => (
                  <tr key={carpeta.id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-6 py-4 text-sm text-gray-900">{carpeta.cedula}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{carpeta.nombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{carpeta.cargo}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{carpeta.celular}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{carpeta.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{carpeta.tipoPersonal}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <Button
                        className="bg-teal-600 hover:bg-teal-700 text-white"
                        onClick={() => window.location.href = `/carrusel}`}
                      >
                        Ver Carrusel
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
