import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'
import { loginAdmin } from '../../store'

export default function AdminLogin() {
  const { login } = useUser()
  const navigate = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const submit = (e) => {
    e.preventDefault()
    const r = loginAdmin(f.email, f.password)
    if (r.error) return setError(r.error)
    login(r.user)
    navigate('/admin/dashboard')
  }
  const inp = 'w-full mt-1 px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <form onSubmit={submit} className="bg-white border border-gray-200 rounded-2xl p-8 w-full max-w-md space-y-4">
        <div className="flex items-center gap-2 text-blue-700"><Shield size={24} /><h1 className="text-xl font-bold">MediCare+ Admin</h1></div>
        {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
        <label className="block text-sm font-medium text-gray-700">Email<input type="email" required className={inp} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label className="block text-sm font-medium text-gray-700">Password<input type="password" required className={inp} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg">Login as admin</button>
        <p className="text-xs text-gray-500">Demo: admin@medicare.in / admin123</p>
        <Link to="/" className="text-sm text-blue-700 underline">Back to website</Link>
      </form>
    </div>
  )
}
