import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import { User as UserIcon, Shield } from 'lucide-react'

function Login() {
  const { login, user } = useUser()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      if (user.role === 'doctor') {
        navigate('/doctor/dashboard')
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard')
      }
    }
  }, [user, navigate])

  const handleLogin = (role) => {
    login(role)
    if (role === 'doctor') {
      navigate('/doctor/dashboard')
    } else if (role === 'admin') {
      navigate('/admin/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="card p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">MediCare+</h1>
        <p className="text-gray-600 mb-8 text-center">Select your role to continue</p>
        
        <div className="space-y-4">
          <button
            onClick={() => handleLogin('doctor')}
            className="w-full flex items-center justify-center space-x-3 p-4 border-2 border-blue-600 rounded-xl hover:bg-blue-50 transition-colors"
          >
            <UserIcon className="text-blue-600" size={24} />
            <span className="text-lg font-medium text-gray-900">Login as Doctor</span>
          </button>
          
          <button
            onClick={() => handleLogin('admin')}
            className="w-full flex items-center justify-center space-x-3 p-4 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <Shield className="text-gray-600" size={24} />
            <span className="text-lg font-medium text-gray-900">Login as Admin</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login
