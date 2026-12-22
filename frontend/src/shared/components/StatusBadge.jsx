function StatusBadge({ status }) {
  const statusStyles = {
    Pending: 'bg-amber-100 text-amber-800',
    Confirmed: 'bg-blue-100 text-blue-800',
    Completed: 'bg-green-100 text-green-800',
    Cancelled: 'bg-red-100 text-red-800'
  }

  const defaultStyle = 'bg-gray-100 text-gray-800'

  return (
    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${statusStyles[status] || defaultStyle}`}>
      {status}
    </span>
  )
}

export default StatusBadge
