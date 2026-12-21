import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, NavLink, Link, Navigate, Outlet } from 'react-router-dom'
import { UserProvider, useUser } from './contexts/UserContext'
import { useToast } from './components/ToastProvider'
import { AuthPage, DoctorsPage, AppointmentsPage, ReviewsPage } from './Pages'
import { Home, About, BookHospital, Contact } from './site/Site'
import DoctorDashboard from './pages/doctor/Dashboard'
import Availability from './pages/doctor/Availability'
import DoctorProfile from './pages/doctor/Profile'
import AdminDashboard from './pages/admin/Dashboard'
import ProfileRequests from './pages/admin/ProfileRequests'
import Approvals from './pages/admin/Approvals'
import AdminPanel from './pages/admin/AdminPanel'
import AdminLogin from './pages/admin/AdminLogin'
import AdminErrorBoundary from './components/AdminErrorBoundary'
import { isTaken, bookClinic, updateClinic, getClinicAppointments } from './store'
import './App.css'

const HOME = { patient: '/doctors', doctor: '/doctor/dashboard', admin: '/admin/dashboard' }

function Layout({ appts, book, reschedule, cancel }) {
  const { user, login, logout } = useUser()
  return (
    <div className="mc-app">
      <header className="ms-nav">
        <Link to="/" className="logo">MediCare+</Link>
        <nav>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/about">About</NavLink>
          {!user && <NavLink to="/book-hospital">For Doctors</NavLink>}
          <NavLink to="/contact">Contact us</NavLink>
          <NavLink to="/doctors">Find Doctors</NavLink>
          {user?.role === 'patient' && <NavLink to="/patient/appointments">My Appointments</NavLink>}
          {user && user.role !== 'patient' && <NavLink to={HOME[user.role]}>Dashboard</NavLink>}
          {user ? <button className="btn btn-outline" onClick={logout}>Logout ({user.name})</button> : <><NavLink to="/login">Login</NavLink><NavLink to="/register">Sign up</NavLink></>}
        </nav>
      </header>
      <main className="ms-main">
        <Outlet context={{ login, user, appts, book, reschedule, cancel }} />
      </main>
      <footer className="ms-foot">© 2026 MediCare+ · Weintern Team 5 · <Link to="/admin/login">Admin login</Link></footer>
    </div>
  )
}


function Routed() {
  const { user, login } = useUser()
  const { showToast } = useToast()
  const [appts, setAppts] = useState(() => getClinicAppointments().filter((a) => a.patientEmail === user?.email))
  
  useEffect(() => {
    const loadAppointments = () => {
      setAppts(getClinicAppointments().filter((a) => a.patientEmail === user?.email))
    }
    loadAppointments()
    const handleStorageChange = () => loadAppointments()
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [user?.email])
  
  const allAppointments = getClinicAppointments()

  const book = (doc, date, slot, reason) => {
    if (isTaken(doc.id, date, slot)) {
      showToast('That slot is already booked. Please pick another time.', 'error')
      return 'taken'
    }
    const id = Date.now()
    bookClinic(id, doc, user, date, slot, reason)
    setAppts(getClinicAppointments().filter((a) => a.patientEmail === user?.email))
    showToast('Appointment booked successfully', 'success')
    return null
  }
  const reschedule = (id) => (date, slot, reason) => {
    const a = appts.find((x) => x.id === id)
    if (isTaken(a.doctorId, date, slot, id)) {
      showToast('That slot is already booked. Please pick another time.', 'error')
      return 'taken'
    }
    updateClinic(id, { date, slot, status: 'Pending', reason })
    setAppts(getClinicAppointments().filter((a) => a.patientEmail === user?.email))
    showToast('Appointment rescheduled successfully', 'success')
    return null
  }
  const cancel = (id) => {
    updateClinic(id, { status: 'Cancelled' })
    setAppts(getClinicAppointments().filter((a) => a.patientEmail === user?.email))
    showToast('Appointment cancelled', 'success')
  }

  return (
    <Routes>
      <Route element={<Layout appts={appts} book={book} reschedule={reschedule} cancel={cancel} />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/book-hospital" element={user ? <Navigate to="/doctors" /> : <BookHospital />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<AuthPage mode="login" onLogin={login} />} />
        <Route path="/register" element={<AuthPage mode="register" onLogin={login} />} />
        <Route path="/doctors" element={<DoctorsPage user={user} onBook={book} existingAppointments={allAppointments} />} />
        <Route path="/doctors/:id/reviews" element={<ReviewsPage />} />
        <Route path="/patient/appointments" element={user ? <AppointmentsPage list={appts} onReschedule={reschedule} onCancel={cancel} existingAppointments={allAppointments} /> : <Navigate to="/login" />} />
      </Route>
      <Route path="/doctor/dashboard" element={user && user.role === 'doctor' ? <DoctorDashboard /> : <Navigate to="/login" />} />
      <Route path="/doctor/availability" element={user && user.role === 'doctor' ? <Availability /> : <Navigate to="/login" />} />
      <Route path="/doctor/profile" element={user && user.role === 'doctor' ? <DoctorProfile /> : <Navigate to="/login" />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminPanel />} />
      <Route path="/admin/overview" element={<AdminDashboard />} />
      <Route path="/admin/approvals" element={<Approvals />} />
      <Route path="/admin/profile-requests" element={
        <AdminErrorBoundary>
          {user && user.role === 'admin' ? <ProfileRequests /> : <Navigate to="/admin/login" />}
        </AdminErrorBoundary>
      } />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default function App() {
  return <UserProvider><BrowserRouter><Routed /></BrowserRouter></UserProvider>
}
