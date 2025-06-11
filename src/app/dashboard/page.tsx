export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-medium mb-2 text-gray-900">Resumen</h2>
          <p className="text-gray-600">Bienvenido al sistema de gestión de Café Quindío.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-medium mb-2 text-gray-900">Actividades Recientes</h2>
          <p className="text-gray-600">No hay actividades recientes.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-medium mb-2 text-gray-900">Estadísticas</h2>
          <p className="text-gray-600">Cargando estadísticas...</p>
        </div>
      </div>
    </div>
  )
}
