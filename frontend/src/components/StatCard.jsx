function StatCard({ title, value, icon: Icon, trend, trendValue, caption }) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {caption && (
            <p className="text-sm mt-2 text-gray-500">{caption}</p>
          )}
          {trend && !caption && (
            <p className={`text-sm mt-2 ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {trend === 'up' ? '↑' : '↓'} {trendValue}
            </p>
          )}
        </div>
        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
          <Icon className="text-blue-600" size={24} />
        </div>
      </div>
    </div>
  )
}

export default StatCard
