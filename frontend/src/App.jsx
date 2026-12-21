import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, NavLink, Link, Navigate, Outlet } from 'react-router-dom'
import { UserProvider, useUser } from './contexts/UserContext'
import { AuthPage, DoctorsPage, AppointmentsPage } from './Pages'
import { Home, About, BookHospital, Contact } from './site/Site'
import DoctorDashboard from './pages/doctor/Dashboard'
import Availability from './pages/doctor/Availability'
import AdminDashboard from './pages/admin/Dashboard'
import Approvals from './pages/admin/Approvals'
import AdminPanel from './pages/admin/AdminPanel'
import AdminLogin from './pages/admin/AdminLogin'
import { isTaken, bookClinic, updateClinic } from './store'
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
          {!user && <NavLink to="/book-hospital">Book our Hospital</NavLink>}
          <NavLink to="/contact">Contact us</NavLink>
          <NavLink to="/doctors">Book Appointment</NavLink>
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
  const [appts, setAppts] = useState(() => { try { return JSON.parse(localStorage.getItem('mc_appts')) || [] } catch { return [] } })
  useEffect(() => localStorage.setItem('mc_appts', JSON.stringify(appts)), [appts])
  const mine = appts.filter((a) => a.patientEmail === user?.email)

  const book = (doc, date, slot) => {
    if (isTaken(doc.id, date, slot)) return 'That slot is already booked. Please pick another time.'
    const id = Date.now()
    bookClinic(id, doc, user, date, slot)
    setAppts([{ id, patientEmail: user.email, doctorId: doc.id, doctorName: doc.name, specialization: doc.specialization, fee: doc.fee, date, slot, status: 'Upcoming' }, ...appts])
  }
  const reschedule = (id) => (date, slot) => {
    const a = appts.find((x) => x.id === id)
    if (isTaken(a.doctorId, date, slot, id)) return alert('That slot is already booked. Please pick another time.')
    updateClinic(id, { date, slot, status: 'Pending' })
    setAppts(appts.map((x) => (x.id === id ? { ...x, date, slot, status: 'Upcoming' } : x)))
  }
  const cancel = (id) => {
    if (!window.confirm('Cancel this appointment?')) return
    updateClinic(id, { status: 'Cancelled' })
    setAppts(appts.map((a) => (a.id === id ? { ...a, status: 'Cancelled' } : a)))
  }

  return (
    <Routes>
      <Route element={<Layout appts={mine} book={book} reschedule={reschedule} cancel={cancel} />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/book-hospital" element={user ? <Navigate to="/doctors" /> : <BookHospital />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<AuthPage mode="login" onLogin={login} />} />
        <Route path="/register" element={<AuthPage mode="register" onLogin={login} />} />
        <Route path="/doctors" element={<DoctorsPage user={user} onBook={book} />} />
        <Route path="/patient/appointments" element={user ? <AppointmentsPage list={mine} onReschedule={(id, d, s) => reschedule(id)(d, s)} onCancel={cancel} /> : <Navigate to="/login" />} />
      </Route>
      <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
      <Route path="/doctor/availability" element={<Availability />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminPanel />} />
      <Route path="/admin/overview" element={<AdminDashboard />} />
      <Route path="/admin/approvals" element={<Approvals />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default function App() {
  return <UserProvider><BrowserRouter><Routed /></BrowserRouter></UserProvider>
}
