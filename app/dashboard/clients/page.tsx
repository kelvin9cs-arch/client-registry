"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Search, Loader2, MapPin, User, FileText } from "lucide-react"

interface Client {
    id: string
    created_at: string
    nombre: string
    apellido: string
    dni: string
    direccion: string | null
    nro_solicitud: string | null
    foto_url: string | null
    estado: string
}

export default function ClientsPage() {
    const [clients, setClients] = useState<Client[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

    useEffect(() => {
        fetchClients()
    }, [])

    const fetchClients = async () => {
        try {
            const { data, error } = await supabase
                .from("clients")
                .select("*")
                .order("created_at", { ascending: false })

            if (error) {
                throw error
            }

            setClients(data || [])
        } catch (error) {
            console.error("Error fetching clients:", error)
        } finally {
            setLoading(false)
        }
    }

    const filteredClients = clients.filter((client) =>
        client.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.dni.includes(searchTerm)
    )

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Lista de Clientes</h1>
                <div className="relative w-full sm:w-64">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        placeholder="Buscar por nombre o DNI..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
                </div>
            ) : filteredClients.length === 0 ? (
                <div className="bg-white p-12 rounded-xl shadow-sm border border-gray-100 text-center">
                    <User className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">No hay clientes encontrados</h3>
                    <p className="mt-2 text-gray-500">Intenta ajustar tu búsqueda o crea un nuevo cliente.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredClients.map((client) => (
                        <div key={client.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                            <div className="aspect-video w-full bg-gray-100 relative">
                                {client.foto_url ? (
                                    <img
                                        src={client.foto_url}
                                        alt={`${client.nombre} ${client.apellido}`}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">
                                        <User className="h-12 w-12" />
                                    </div>
                                )}
                                <div className="absolute top-2 right-2">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${client.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                                        }`}>
                                        {client.estado.toUpperCase()}
                                    </span>
                                </div>
                            </div>

                            <div className="p-5 space-y-4">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 truncate">
                                        {client.nombre} {client.apellido}
                                    </h3>
                                    <p className="text-sm text-gray-500 flex items-center mt-1">
                                        <FileText className="w-4 h-4 mr-1" />
                                        DNI: {client.dni}
                                    </p>
                                </div>

                                <div className="space-y-2 text-sm text-gray-600">
                                    {client.direccion && (
                                        <div className="flex items-start">
                                            <MapPin className="w-4 h-4 mr-2 mt-0.5 text-gray-400" />
                                            <span className="flex-1">{client.direccion}</span>
                                        </div>
                                    )}
                                    {client.nro_solicitud && (
                                        <div className="flex items-center">
                                            <span className="font-medium mr-2">Solicitud:</span>
                                            {client.nro_solicitud}
                                        </div>
                                    )}
                                </div>

                                {client.observacion && (
                                    <div className="pt-3 border-t border-gray-100">
                                        <p className="text-xs text-gray-500 italic line-clamp-2">
                                            "{client.observacion}"
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
