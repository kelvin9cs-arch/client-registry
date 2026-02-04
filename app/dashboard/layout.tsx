"use client"

import Link from "next/link"
import { Users, UserPlus, LogOut, LayoutDashboard } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                router.push("/login")
            }
            setLoading(false)
        }

        checkUser()
    }, [router])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push("/login")
    }

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Cargando...</div>
    }

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar - Hidden on mobile, typically controlled by state but simple for now */}
            <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
                <div className="p-6 border-b">
                    <h1 className="text-2xl font-bold text-indigo-600">ClientApp</h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <Link
                        href="/dashboard"
                        className="flex items-center p-3 text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 group"
                    >
                        <LayoutDashboard className="w-5 h-5 mr-3 text-gray-500 group-hover:text-indigo-600" />
                        <span className="font-medium">Panel Principal</span>
                    </Link>
                    <Link
                        href="/dashboard/register"
                        className="flex items-center p-3 text-gray-700 hover:bg-gray-100 rounded-lg group transition-colors"
                    >
                        <UserPlus className="w-5 h-5 mr-3 text-gray-500 group-hover:text-indigo-600" />
                        <span className="font-medium">Registrar Cliente</span>
                    </Link>
                    <Link
                        href="/dashboard/clients"
                        className="flex items-center p-3 text-gray-700 hover:bg-gray-100 rounded-lg group transition-colors"
                    >
                        <Users className="w-5 h-5 mr-3 text-gray-500 group-hover:text-indigo-600" />
                        <span className="font-medium">Ver Clientes</span>
                    </Link>
                </nav>
                <div className="p-4 border-t">
                    <button
                        onClick={handleLogout}
                        className="flex items-center w-full p-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <LogOut className="w-5 h-5 mr-3" />
                        <span className="font-medium">Cerrar Sesión</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                <header className="bg-white shadow-sm md:hidden">
                    <div className="p-4 flex items-center justify-between">
                        <h1 className="text-xl font-bold text-indigo-600">ClientApp</h1>
                        {/* Mobile menu button would go here */}
                    </div>
                </header>
                <div className="p-4 md:p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    )
}
