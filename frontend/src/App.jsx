import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, NavLink, Link, Navigate } from 'react-router-dom';
import { AuthPage, DoctorsPage, AppointmentsPage } from './pages';
import './App.css';

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('mc_user')) || null);
    const [appts, setAppts] = useState(() => JSON.parse(localStorage.getItem('mc_appts')) || [
        { id: 1, doctorName: "Dr. Neha Kapoor", specialization: "Pediatrician", fee: 500, date: "2026-10-12", slot: "11:30 AM", status: "Past" }
    ]);

    useEffect(() => localStorage.setItem('mc_user', JSON.stringify(user)), [user]);
    useEffect(() => localStorage.setItem('mc_appts', JSON.stringify(appts)), [appts]);

    const bookAppt = (doc, date, slot) => {
        setAppts([{ id: Date.now(), doctorName: doc.name, specialization: doc.specialization, fee: doc.fee, date, slot, status: 'Upcoming' }, ...appts]);
    };

    const rescheduleAppt = (id, date, slot) => {
        setAppts(appts.map((a) => (a.id === id ? { ...a, date, slot, status: 'Upcoming' } : a)));
    };

    const cancelAppt = (id) => {
        if (window.confirm('Cancel this appointment?')) {
            setAppts(appts.map((a) => (a.id === id ? { ...a, status: 'Cancelled' } : a)));
        }
    };

    return (
        <HashRouter>
            <header className="navbar">
                <Link to="/doctors" className="logo">MediCare+</Link>
                <nav className="nav-links">
                    <NavLink to="/doctors">Find Doctors</NavLink>
                    {user && <NavLink to="/patient/appointments">My Appointments</NavLink>}
                    {!user ? <NavLink to="/login">Login / Register</NavLink> : (
                        <>
                            <span className="badge-user">{user.name} ({user.role})</span>
                            <button className="btn btn-outline" onClick={() => setUser(null)}>Logout</button>
                        </>
                    )}
                </nav>
            </header>
            <div className="container">
                <Routes>
                    <Route path="/" element={<Navigate to="/doctors" />} />
                    <Route path="/login" element={<AuthPage mode="login" onLogin={setUser} />} />
                    <Route path="/register" element={<AuthPage mode="register" onLogin={setUser} />} />
                    <Route path="/doctors" element={<DoctorsPage user={user} onBook={bookAppt} />} />
                    <Route path="/patient/appointments" element={user ? <AppointmentsPage list={appts} onReschedule={rescheduleAppt} onCancel={cancelAppt} /> : <Navigate to="/login" />} />
                </Routes>
            </div>
        </HashRouter>
    );
}