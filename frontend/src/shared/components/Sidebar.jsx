import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { getProfileRequests } from '../../services/store'
import { 
  LayoutDashboard, 
  Calendar, 
  LogOut, 
  Menu, 
  X,
  User,
  Stethoscope,
  FileText
} from 'lucide-react'

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useUser()

  useEffect(() => {
    if (user?.role === 'admin') {
      const loadPendingCount = () => {
        try {
          const requests = getProfileRequests()
          const count = requests.filter(r => r.status === 'Pending').length
          setPendingCount(count)
        } catch (e) {
          setPendingCount(0)
        }
      }
      loadPendingCount()
      const handleStorageChange = () => loadPendingCount()
      window.addEventListener('storage', handleStorageChange)
      return () => window.removeEventListener('storage', handleStorageChange)
    }
  }, [user?.role])

  const doctorLinks = [
    { path: '/doctor/dashboard', label: 'My Appointments', icon: Calendar },
    { path: '/doctor/availability', label: 'Availability', icon: LayoutDashboard },
  ]

  const adminLinks = [
    { path: '/admin/dashboard', label: 'Admin Panel', icon: User },
    { path: '/admin/overview', label: 'Classic Overview', icon: LayoutDashboard },
    { path: '/admin/profile-requests', label: 'Profile Requests', icon: FileText, badge: pendingCount },
  ]

  const links = user?.role === 'doctor' ? doctorLinks : adminLinks

  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (!user) return null

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white shadow-md z-50 px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Stethoscope className="text-white" size={16} />
            </div>
            <span className="text-lg font-bold text-gray-900">MediCare+</span>
          </Link>
          <div className="w-10"></div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-white shadow-xl z-40
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:sticky lg:self-start lg:h-screen lg:shadow-none
          lg:top-0
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo - desktop only */}
          <div className="hidden lg:block p-6 border-b border-gray-100">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <Stethoscope className="text-white" size={20} />
              </div>
              <span className="text-xl font-bold text-gray-900">MediCare+</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1 lg:pt-6">
            {links.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center justify-between space-x-3 px-4 py-3 rounded-xl transition-all duration-200
                    ${isActive(link.path)
                      ? 'bg-blue-50 text-blue-600 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <Icon size={20} />
                    <span>{link.label}</span>
                  </div>
                  {link.badge > 0 && (
                    <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {link.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* User profile */}
          <div className="p-4 border-t border-gray-100">
            {user?.role === 'doctor' ? (
              <Link
                to="/doctor/profile"
                className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="text-blue-600" size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 text-sm">{user.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                </div>
              </Link>
            ) : (
              <div className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="text-blue-600" size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 text-sm">{user.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                </div>
              </div>
            )}
          </div>

          {/* Logout */}
          <div className="p-4">
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
