"use client"

import { useState, useRef } from "react"
import { Camera, Save, X, Upload } from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function RegisterClientPage() {
    const [formData, setFormData] = useState({
        nombre: "",
        apellido: "",
        dni: "",
        direccion: "",
        nro_solicitud: "",
        observacion: "",
    })
    const [image, setImage] = useState<string | null>(null)
    const [isCameraOpen, setIsCameraOpen] = useState(false)
    const videoRef = useRef<HTMLVideoElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const startCamera = async () => {
        setIsCameraOpen(true)
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
            if (videoRef.current) {
                videoRef.current.srcObject = stream
            }
        } catch (err) {
            console.error("Error accessing camera:", err)
            alert("No se pudo acceder a la cámara. Por favor verifica los permisos.")
            setIsCameraOpen(false)
        }
    }

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current
            const canvas = canvasRef.current

            canvas.width = video.videoWidth
            canvas.height = video.videoHeight

            const context = canvas.getContext("2d")
            if (context) {
                context.drawImage(video, 0, 0, canvas.width, canvas.height)
                const imageUrl = canvas.toDataURL("image/png")
                setImage(imageUrl)
                stopCamera()
            }
        }
    }

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream
            const tracks = stream.getTracks()
            tracks.forEach((track) => track.stop())
            videoRef.current.srcObject = null
        }
        setIsCameraOpen(false)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.nombre || !formData.apellido || !formData.dni) {
            alert("Por favor complete los campos obligatorios")
            return
        }

        try {
            let publicUrl = null

            // 1. Upload Image if exists
            if (image) {
                // Convert base64 to blob
                const res = await fetch(image)
                const blob = await res.blob()
                const fileName = `${Date.now()}-${formData.dni}.png`

                // Upload to 'clientes-photos' bucket
                // Note: You must create this bucket in Supabase Dashboard -> Storage
                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from("clientes-photos")
                    .upload(fileName, blob)

                if (uploadError) {
                    console.error("Error uploading image:", uploadError)
                    // Continue without image or handle error? For now, alert
                    alert("Error subiendo la imagen: " + uploadError.message)
                    return
                }

                // Get Public URL
                const { data: publicUrlData } = supabase.storage
                    .from("clientes-photos")
                    .getPublicUrl(fileName)

                publicUrl = publicUrlData.publicUrl
            }

            // 2. Insert Client Data
            const { error: insertError } = await supabase
                .from("clients")
                .insert({
                    nombre: formData.nombre,
                    apellido: formData.apellido,
                    dni: formData.dni,
                    direccion: formData.direccion,
                    nro_solicitud: formData.nro_solicitud,
                    observacion: formData.observacion,
                    foto_url: publicUrl,
                    // vendedor_id is auto-assigned by RLS/Trigger or we can trust the default RLS
                })

            if (insertError) throw insertError

            alert("Cliente registrado exitosamente!")
            // Reset form
            setFormData({
                nombre: "",
                apellido: "",
                dni: "",
                direccion: "",
                nro_solicitud: "",
                observacion: "",
            })
            setImage(null)

        } catch (error: any) {
            console.error("Error saving client:", error)
            alert("Error guardando cliente: " + error.message)
        }
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Registrar Nuevo Cliente</h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-white shadow-sm rounded-xl border border-gray-100 p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Nombre *</label>
                        <input
                            type="text"
                            name="nombre"
                            required
                            value={formData.nombre}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2.5 px-3 border"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Apellido *</label>
                        <input
                            type="text"
                            name="apellido"
                            required
                            value={formData.apellido}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2.5 px-3 border"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">DNI *</label>
                        <input
                            type="text"
                            name="dni"
                            required
                            value={formData.dni}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2.5 px-3 border"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Nro. Solicitud</label>
                        <input
                            type="text"
                            name="nro_solicitud"
                            value={formData.nro_solicitud}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2.5 px-3 border"
                        />
                    </div>
                    <div className="col-span-1 md:col-span-2 space-y-2">
                        <label className="text-sm font-medium text-gray-700">Dirección</label>
                        <input
                            type="text"
                            name="direccion"
                            value={formData.direccion}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2.5 px-3 border"
                        />
                    </div>
                    <div className="col-span-1 md:col-span-2 space-y-2">
                        <label className="text-sm font-medium text-gray-700">Observación</label>
                        <textarea
                            name="observacion"
                            rows={3}
                            value={formData.observacion}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2.5 px-3 border"
                        />
                    </div>
                </div>

                {/* Camera Section */}
                <div className="space-y-4 pt-4 border-t border-gray-100">
                    <h3 className="text-lg font-medium text-gray-900">Fotografía del Documento</h3>

                    <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 space-y-4">
                        {!isCameraOpen && !image && (
                            <div className="text-center space-y-2">
                                <Camera className="w-12 h-12 text-gray-400 mx-auto" />
                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={startCamera}
                                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
                                    >
                                        Abrir Cámara
                                    </button>
                                    <label className="px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-lg text-sm font-medium text-indigo-700 hover:bg-indigo-100 cursor-pointer shadow-sm">
                                        Subir Archivo
                                        <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    setImage(reader.result as string);
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }} />
                                    </label>
                                </div>
                            </div>
                        )}

                        {isCameraOpen && (
                            <div className="relative w-full max-w-md aspect-video bg-black rounded-lg overflow-hidden">
                                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                                    <button
                                        type="button"
                                        onClick={capturePhoto}
                                        className="p-3 bg-white rounded-full shadow-lg hover:bg-gray-100"
                                    >
                                        <div className="w-6 h-6 rounded-full border-2 border-indigo-600 bg-indigo-600" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={stopCamera}
                                        className="p-3 bg-white rounded-full shadow-lg hover:bg-red-50 text-red-600"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {image && !isCameraOpen && (
                            <div className="relative w-full max-w-md">
                                <img src={image} alt="Preview" className="w-full rounded-lg shadow-md" />
                                <button
                                    type="button"
                                    onClick={() => setImage(null)}
                                    className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur rounded-full shadow-sm hover:bg-white text-gray-600"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                        <canvas ref={canvasRef} className="hidden" />
                    </div>
                </div>

                <div className="flex justify-end pt-6 border-t border-gray-100">
                    <button
                        type="submit"
                        className="flex items-center px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 shadow-sm transition-colors"
                    >
                        <Save className="w-4 h-4 mr-2" />
                        Guardar Cliente
                    </button>
                </div>
            </form>
        </div>
    )
}
