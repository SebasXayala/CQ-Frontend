"use client"

import type React from "react"
import { useState, useRef } from "react"
import { useSession } from "next-auth/react"
import Sidebar from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Folder, User, FileText, Copy, Check, LinkIcon } from "lucide-react"
import { crearCandidato } from "@/services/candidateService"

interface Carpeta {
  id: string
  nombre: string
  tipoDocumento: string
  cedula: string
  cargo: string
  tipoPersonal: string
  fechaCreacion: string
  enlace: string
}

export default function SeleccionPage() {
  const [isOpen, setIsOpen] = useState(false)
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false)
  const [carpetas, setCarpetas] = useState<Carpeta[]>([])
  const [currentLink, setCurrentLink] = useState("")
  const [copied, setCopied] = useState(false)
  const linkInputRef = useRef<HTMLInputElement>(null)
  const { data: session } = useSession();
  
  const [formData, setFormData] = useState({
    campo1: "",
    campo2: "",
    cargo: "",
    tipoDocumento: "",
    tipoPersonal: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const enlace = `localhost:3001/vistaCandidato`;
    const token = (session as any)?.accessToken;

    try {
      await crearCandidato({
        nombre: formData.campo1,
        cedula: formData.campo2,
        cargo: formData.cargo,
        tipoDocumento: formData.tipoDocumento,
        tipoPersonal: formData.tipoPersonal,
      }, token);

      const nuevoCandidato: Carpeta = {
        id: Date.now().toString(),
        nombre: formData.campo1,
        cedula: formData.campo2,
        cargo: formData.cargo,
        tipoDocumento: formData.tipoDocumento,
        tipoPersonal: formData.tipoPersonal,
        fechaCreacion: new Date().toLocaleDateString("es-ES"),
        enlace: enlace,
      };

      setCarpetas((prev) => [...prev, nuevoCandidato]);
      setIsOpen(false);
      setCurrentLink(enlace);
      setIsLinkDialogOpen(true);
      setFormData({
        campo1: "",
        campo2: "",
        cargo: "",
        tipoDocumento: "",
        tipoPersonal: "",
      });
      console.log("Candidato", nuevoCandidato);
    } catch (error) {
      // Manejo de error opcional
      console.error("Error creando candidato:", error);
      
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

  const getCargoLabel = (cargo: string) => {
    const cargos: { [key: string]: string } = {
      barista: "BARISTA",
      supervisor: "SUPERVISOR",
      operario: "OPERARIO (A)",
    }
    return cargos[cargo] || cargo
  }

  const getTipoDocumentoLabel = (tipo: string) => {
    const tipos: { [key: string]: string } = {
      cedula: "Cédula de Ciudadanía",
      pasaporte: "Pasaporte",
      "cedula-extranjeria": "Cédula de Extranjería",
    }
    return tipos[tipo] || tipo
  }

  const getTipoPersonalLabel = (tipo: string) => {
    const tipos: { [key: string]: string } = {
      administrativo: "Administrativo",
      operativo: "Operativo",
      practicante_operativo: "Practicante Operativo",
      practicante_administrativo: "Practicante Administrativo",
    }
    return tipos[tipo] || tipo
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Selección</h1>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Crear Carpeta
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
                  <Label>Tipo de Documento</Label>
                  <Select
                    value={formData.tipoDocumento}
                    onValueChange={(value: string) => handleInputChange("tipoDocumento", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione tipo de documento" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cedula">Cédula de Ciudadanía</SelectItem>
                      <SelectItem value="pasaporte">Pasaporte</SelectItem>
                      <SelectItem value="cedula-extranjeria">Cédula de Extranjería</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Tipo de Personal</Label>
                  <Select
                    value={formData.tipoPersonal}
                    onValueChange={(value: string) => handleInputChange("tipoPersonal", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione tipo de personal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="administrativo">Administrativo</SelectItem>
                      <SelectItem value="operativo">Operativo</SelectItem>
                      <SelectItem value="practicante_operativo">Practicante Operativo</SelectItem>
                      <SelectItem value="practicante_administrativo">Practicante Administrativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Cargo</Label>
                  <Select value={formData.cargo} onValueChange={(value: string) => handleInputChange("cargo", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el cargo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="barista">Barista</SelectItem>
                      <SelectItem value="supervisor">Supervisor</SelectItem>
                      <SelectItem value="operario">Operario (A)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
                    Crear Carpeta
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

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <p className="text-gray-600 mb-6">Gestión de carpetas de selección de personal.</p>

          {carpetas.length === 0 ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No hay carpetas creadas aún.</p>
              <p className="text-sm text-gray-400 mt-2">Haz clic en "Crear Carpeta" para comenzar.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Carpetas Creadas ({carpetas.length})</h2>
              <div className="grid gap-4">
                {carpetas.map((carpeta) => (
                  <div
                    key={carpeta.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <Folder className="w-8 h-8 text-teal-600 mt-1" />
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">{carpeta.nombre}</h3>
                          <p className="text-gray-600 text-sm mb-3">{carpeta.cedula}</p>
                          <div className="flex flex-wrap gap-4 text-sm">
                            <div className="flex items-center space-x-1">
                              <FileText className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-600">{getCargoLabel(carpeta.cargo)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <FileText className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-600">{getTipoDocumentoLabel(carpeta.tipoDocumento)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <User className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-600">{getTipoPersonalLabel(carpeta.tipoPersonal)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Creada el</p>
                        <p className="text-sm font-medium text-gray-700">{carpeta.fechaCreacion}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
