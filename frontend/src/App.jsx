import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { UserProvider } from './contexts/UserContext'
import Login from './pages/Login'
import DoctorDashboard from './pages/doctor/Dashboard'
import Availability from './pages/doctor/Availability'
import AdminDashboard from './pages/admin/Dashboard'

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/availability" element={<Availability />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Routes>
      </BrowserRouter>
    </UserProvider>
  )
}

export default App
