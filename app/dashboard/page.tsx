export default function DashboardPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Panel Principal</h1>
                    <p className="mt-1 text-gray-500">Bienvenido de nuevo.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Stat Card 1 */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                        Clientes Hoy
                    </h3>
                    <p className="mt-2 text-3xl font-bold text-gray-900">12</p>
                    <div className="mt-2 text-sm text-green-600 flex items-center">
                        <span>+4% vs ayer</span>
                    </div>
                </div>

                {/* Stat Card 2 */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                        Total Registrados
                    </h3>
                    <p className="mt-2 text-3xl font-bold text-gray-900">1,245</p>
                </div>

                {/* Stat Card 3 */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                        Pendientes
                    </h3>
                    <p className="mt-2 text-3xl font-bold text-gray-900">5</p>
                    <div className="mt-2 text-sm text-yellow-600">
                        Requieren revisión
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900">Actividad Reciente</h3>
                </div>
                <div className="p-6 text-center text-gray-500 py-12">
                    No hay actividad reciente para mostrar.
                </div>
            </div>
        </div>
    )
}
