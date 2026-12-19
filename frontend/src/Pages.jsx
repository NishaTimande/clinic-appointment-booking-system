import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const DOCTORS = [
    { id: 1, name: "Dr. Ananya Verma", specialization: "Cardiologist", experienceYears: 12, fee: 800, bio: "Heart specialist with expertise in preventive cardiology." },
    { id: 2, name: "Dr. Niya verma", specialization: "Dermatologist", experienceYears: 8, fee: 600, bio: "Specialist in clinical dermatology and skin care." },
    { id: 3, name: "Dr. Neha Kapoor", specialization: "Pediatrician", experienceYears: 10, fee: 500, bio: "Child specialist focusing on newborn and child health." },
    { id: 4, name: "Dr. Rajesh Nair", specialization: "Orthopedic", experienceYears: 15, fee: 900, bio: "Expert in joint replacement and sports injuries." }
];

const SLOTS = ["10:00 AM", "11:30 AM", "02:00 PM", "04:30 PM", "06:00 PM"];

export function AuthPage({ mode, onLogin }) {
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'Patient' });
    const navigate = useNavigate();
    const isRegister = mode === 'register';

    const handleSubmit = (e) => {
        e.preventDefault();
        const userName = isRegister ? form.name : form.email.split('@')[0];
        onLogin({ name: userName, email: form.email, phone: form.phone, role: form.role });
        navigate('/doctors');
    };

    return (
        <div className="card auth-card">
            <h2 style={{ marginBottom: '1rem' }}>{isRegister ? 'Register' : 'Login'}</h2>
            <form onSubmit={handleSubmit}>
                {isRegister && (
                    <div className="form-group">
                        <label>Name</label>
                        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Rahul Sharma" />
                    </div>
                )}
                <div className="form-group">
                    <label>Email</label>
                    <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="rahul@example.com" />
                </div>
                {isRegister && (
                    <div className="form-group">
                        <label>Phone</label>
                        <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="9876543210" />
                    </div>
                )}
                <div className="form-group">
                    <label>Password</label>
                    <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
                </div>
                <div className="form-group">
                    <label>Role</label>
                    <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                        <option value="Patient">Patient</option>
                        <option value="Doctor">Doctor</option>
                    </select>
                </div>
                <button type="submit" className="btn btn-full">{isRegister ? 'Sign Up' : 'Sign In'}</button>
            </form>
            <p className="muted" style={{ marginTop: '1rem', textAlign: 'center' }}>
                {isRegister ? <>Already registered? <Link to="/login">Login</Link></> : <>New user? <Link to="/register">Register</Link></>}
            </p>
        </div>
    );
}

function SlotModal({ title, doctor, onClose, onSave }) {
    const today = new Date().toISOString().split('T')[0];
    const [date, setDate] = useState(today);
    const [slot, setSlot] = useState('');

    const submit = () => {
        if (!date || !slot) return alert('Please pick a date and time slot.');
        onSave(date, slot);
    };

    return (
        <div className="modal-bg">
            <div className="modal">
                <h3>{title}</h3>
                <p className="muted">{doctor.name} ({doctor.specialization}) • ₹{doctor.fee}</p>
                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <label>Pick Date</label>
                    <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <label>Available Time Slots</label>
                <div className="slots">
                    {SLOTS.map((s) => (
                        <button key={s} type="button" className={`slot ${slot === s ? 'selected' : ''}`} onClick={() => setSlot(s)}>{s}</button>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <button type="button" className="btn" style={{ flex: 1 }} onClick={submit}>Confirm</button>
                    <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
                </div>
            </div>
        </div>
    );
}

export function DoctorsPage({ user, onBook }) {
    const [search, setSearch] = useState('');
    const [spec, setSpec] = useState('');
    const [selectedDoc, setSelectedDoc] = useState(null);
    const navigate = useNavigate();

    const filtered = DOCTORS.filter((d) =>
        d.name.toLowerCase().includes(search.toLowerCase()) && (spec === '' || d.specialization === spec)
    );

    const openModal = (doc) => {
        if (!user) {
            alert('Please login first to book a slot.');
            return navigate('/login');
        }
        setSelectedDoc(doc);
    };

    return (
        <div>
            <h2 style={{ marginBottom: '1rem' }}>Find Doctors & Book Slot</h2>
            <div className="filters">
                <input placeholder="Search by doctor name..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <select value={spec} onChange={(e) => setSpec(e.target.value)}>
                    <option value="">All Specializations</option>
                    <option value="Cardiologist">Cardiologist</option>
                    <option value="Dermatologist">Dermatologist</option>
                    <option value="Pediatrician">Pediatrician</option>
                    <option value="Orthopedic">Orthopedic</option>
                </select>
            </div>
            <div className="grid">
                {filtered.map((doc) => (
                    <div key={doc.id} className="card">
                        <span className="tag">{doc.specialization}</span>
                        <h3>{doc.name}</h3>
                        <p className="muted"><strong>{doc.experienceYears} yrs</strong> exp • Fee: <strong>₹{doc.fee}</strong></p>
                        <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>{doc.bio}</p>
                        <button className="btn btn-full" onClick={() => openModal(doc)}>Book Slot</button>
                    </div>
                ))}
            </div>
            {selectedDoc && (
                <SlotModal
                    title="Book Appointment"
                    doctor={selectedDoc}
                    onClose={() => setSelectedDoc(null)}
                    onSave={(date, slot) => {
                        onBook(selectedDoc, date, slot);
                        setSelectedDoc(null);
                        navigate('/patient/appointments');
                    }}
                />
            )}
        </div>
    );
}

export function AppointmentsPage({ list, onReschedule, onCancel }) {
    const [editAppt, setEditAppt] = useState(null);

    return (
        <div>
            <h2 style={{ marginBottom: '1rem' }}>My Appointments</h2>
            {list.length === 0 ? <div className="card">No appointments found.</div> : list.map((a) => (
                <div key={a.id} className="card appt-row">
                    <div>
                        <h3>{a.doctorName} ({a.specialization})</h3>
                        <p className="muted">Date: <strong>{a.date}</strong> • Slot: <strong>{a.slot}</strong></p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span className={`status ${a.status}`}>{a.status}</span>
                        {a.status === 'Upcoming' && (
                            <>
                                <button className="btn btn-outline" onClick={() => setEditAppt(a)}>Reschedule</button>
                                <button className="btn btn-danger" onClick={() => onCancel(a.id)}>Cancel</button>
                            </>
                        )}
                    </div>
                </div>
            ))}
            {editAppt && (
                <SlotModal
                    title="Reschedule Slot"
                    doctor={{ name: editAppt.doctorName, specialization: editAppt.specialization, fee: editAppt.fee }}
                    onClose={() => setEditAppt(null)}
                    onSave={(date, slot) => {
                        onReschedule(editAppt.id, date, slot);
                        setEditAppt(null);
                    }}
                />
            )}
        </div>
    );
}